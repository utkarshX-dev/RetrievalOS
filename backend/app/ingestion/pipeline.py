from __future__ import annotations

from typing import Any
from uuid import uuid4

from app.core.cache import cache
from app.core.jobs import job_manager
from app.core.storage import db, utc_now_iso
from app.ingestion.chunker import chunk_sections, config_fingerprint
from app.ingestion.parser import analyze_document_structure, extract_document, sha256_bytes
from app.rag.engine import get_active_pipeline_config
from app.rag.providers import embedding_adapter, vector_adapter


async def refresh_project_counts(project_id: str) -> None:
    doc_count = await db.count("documents", {"project_id": project_id})
    chunk_count = await db.count("chunks", {"project_id": project_id, "is_active": True})
    await db.update_one(
        "projects",
        {"id": project_id},
        {
            "document_count": doc_count,
            "chunk_count": chunk_count,
            "updated_at": utc_now_iso(),
        },
    )
    await cache.bump_project_epoch(project_id)


async def process_document_job(
    *,
    job_id: str,
    document_id: str,
    project_id: str,
    is_update: bool = False,
    update_reason: str = "Initial ingestion",
) -> None:
    """
    Full modular ingestion pipeline with incremental section/chunk diffing.
    Stages: EXTRACTING -> ANALYZING -> CHUNKING -> EMBEDDING -> INDEXING -> COMPLETED.
    Only activates new version & removes obsolete vectors after full success.
    """
    doc = await db.find_one("documents", {"id": document_id, "project_id": project_id})
    project = await db.find_one("projects", {"id": project_id})
    if not doc or not project:
        raise RuntimeError("Document or project not found for ingestion job.")

    cfg, _, _ = await get_active_pipeline_config(project)
    strategy = cfg.get("chunking_strategy", "structure_aware")
    chunk_size = int(cfg.get("chunk_size", 800))
    chunk_overlap = int(cfg.get("chunk_overlap", 120))
    emb_model = cfg.get("embedding_model", "llama-text-embed-v2")
    emb_dims = int(cfg.get("embedding_dimensions", 1024))
    namespace = cfg.get("vector_namespace") or project.get("namespace") or f"proj-{project_id[:8]}"
    fp = config_fingerprint(strategy, chunk_size, chunk_overlap, emb_model, emb_dims)

    new_version = int(doc.get("version", 1))
    prev_version = new_version - 1 if is_update and new_version > 1 else None

    async def set_stage(status: str, progress: int, msg: str) -> None:
        await db.update_one(
            "documents",
            {"id": document_id},
            {"status": status, "progress": progress, "current_stage": msg, "updated_at": utc_now_iso(), "error": None},
        )
        await job_manager.update_job(job_id, status="RUNNING", progress=progress, current_stage=msg)

    try:
        # 1. Read original file from GridFS / local storage
        await set_stage("EXTRACTING", 15, "Extracting text and structural elements")
        raw_bytes = await db.read_file(doc["gridfs_file_id"])
        if raw_bytes is None:
            raise RuntimeError("Original file could not be recovered from storage.")
        extracted = extract_document(doc["filename"], raw_bytes)

        # Save extracted document snapshot
        await db.update_one(
            "extracted_documents",
            {"document_id": document_id, "version": new_version},
            {
                "document_id": document_id,
                "project_id": project_id,
                "version": new_version,
                "raw_text": extracted.raw_text,
                "page_count": extracted.page_count,
                "metadata": extracted.metadata,
                "created_at": utc_now_iso(),
            },
            upsert=True,
        )

        # 2. Structural analysis
        await set_stage("ANALYZING", 32, "Analyzing document structure and content types")
        analysis = analyze_document_structure(extracted)

        # Compare sections for incremental updates
        prev_sections = await db.find_many("document_sections", {"document_id": document_id, "is_active": True})
        prev_by_key = {s["section_key"]: s for s in prev_sections}
        prev_by_hash = {s["content_hash"]: s for s in prev_sections}

        new_section_docs: list[dict[str, Any]] = []
        unchanged_count = 0
        changed_count = 0
        added_count = 0
        seen_prev_keys: set[str] = set()

        for sec in extracted.sections:
            sec_doc = {
                "id": str(uuid4()),
                "project_id": project_id,
                "document_id": document_id,
                "document_version": new_version,
                "section_key": sec.section_key,
                "heading": sec.heading,
                "heading_path": sec.heading_path,
                "content": sec.content,
                "content_hash": sec.content_hash,
                "section_type": sec.section_type,
                "order": sec.order,
                "page": sec.page,
                "is_active": False,  # Activated atomically at completion
            }
            if sec.section_key in prev_by_key:
                seen_prev_keys.add(sec.section_key)
                if prev_by_key[sec.section_key]["content_hash"] == sec.content_hash:
                    unchanged_count += 1
                else:
                    changed_count += 1
            elif sec.content_hash in prev_by_hash:
                seen_prev_keys.add(prev_by_hash[sec.content_hash]["section_key"])
                unchanged_count += 1
            else:
                added_count += 1
            new_section_docs.append(sec_doc)

        removed_count = max(0, len(prev_sections) - len(seen_prev_keys)) if prev_sections else 0

        for sdoc in new_section_docs:
            await db.insert_one("document_sections", sdoc)

        # 3. Deterministic Chunking
        await set_stage("CHUNKING", 52, f"Executing {strategy} chunking engine")
        chunk_outputs = chunk_sections(
            new_section_docs,
            strategy=strategy,
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )

        # Reuse previous chunk records & vectors when content hash + config fingerprint match
        old_chunks = await db.find_many("chunks", {"document_id": document_id, "is_active": True})
        old_by_hash = {
            c["content_hash"]: c
            for c in old_chunks
            if c.get("config_fingerprint") == fp and c.get("embedding_dimensions") == emb_dims
        }

        reused_chunks: list[dict[str, Any]] = []
        to_embed_outputs: list[tuple[dict[str, Any], str]] = []
        new_chunk_docs: list[dict[str, Any]] = []

        for co in chunk_outputs:
            chunk_id = str(uuid4())
            vector_id = f"{project_id[:8]}:{document_id[:8]}:v{new_version}:{co.chunk_index}:{co.content_hash[:8]}"
            base_doc = {
                "id": chunk_id,
                "project_id": project_id,
                "document_id": document_id,
                "document_version": new_version,
                "section_id": co.section_id,
                "heading_path": co.heading_path,
                "chunk_index": co.chunk_index,
                "text": co.text,
                "content_hash": co.content_hash,
                "config_fingerprint": fp,
                "token_count": co.token_count,
                "char_count": co.char_count,
                "chunking_strategy": co.chunking_strategy,
                "embedding_model": emb_model,
                "embedding_dimensions": emb_dims,
                "vector_id": vector_id,
                "metadata": co.metadata,
                "is_active": False,
            }
            if is_update and co.content_hash in old_by_hash:
                # Re-use vector reference by keeping old vector_id active
                prev_c = old_by_hash[co.content_hash]
                base_doc["vector_id"] = prev_c["vector_id"]
                reused_chunks.append(base_doc)
            else:
                to_embed_outputs.append((base_doc, co.text))
            new_chunk_docs.append(base_doc)

        # 4. Generate embeddings only for new/changed chunks
        await set_stage("EMBEDDING", 72, f"Embedding {len(to_embed_outputs)} chunks ({len(reused_chunks)} reused)")
        vectors_to_upsert: list[dict[str, Any]] = []
        if to_embed_outputs:
            texts = [t for _, t in to_embed_outputs]
            embs, _ = await embedding_adapter.embed_texts(
                texts,
                model=emb_model,
                dimensions=emb_dims,
                input_type="passage",
            )
            for (cdoc, chunk_text), vec in zip(to_embed_outputs, embs):
                vectors_to_upsert.append(
                    {
                        "id": cdoc["vector_id"],
                        "values": vec,
                        "text": chunk_text,
                        "metadata": {
                            "project_id": project_id,
                            "document_id": document_id,
                            "document_version": new_version,
                            "chunk_id": cdoc["id"],
                            "heading_path": cdoc["heading_path"],
                            "is_active": True,
                        },
                    }
                )

        # 5. Upsert new vectors into Pinecone (or local vector store)
        await set_stage("INDEXING", 88, f"Indexing {len(vectors_to_upsert)} vectors in namespace '{namespace}'")
        if vectors_to_upsert:
            await vector_adapter.upsert(namespace, vectors_to_upsert)

        # Persist chunk records (inactive until atomic switch)
        for cdoc in new_chunk_docs:
            await db.insert_one("chunks", cdoc)

        # 6. Atomic activation: activate new version, deactivate old version, delete obsolete vectors
        new_vector_ids = {c["vector_id"] for c in new_chunk_docs}
        obsolete_vector_ids = [c["vector_id"] for c in old_chunks if c["vector_id"] not in new_vector_ids]

        await db.update_many("document_sections", {"document_id": document_id, "document_version": {"$ne": new_version}}, {"is_active": False})
        await db.update_many("document_sections", {"document_id": document_id, "document_version": new_version}, {"is_active": True})

        await db.update_many("chunks", {"document_id": document_id, "document_version": {"$ne": new_version}}, {"is_active": False})
        await db.update_many("chunks", {"document_id": document_id, "document_version": new_version}, {"is_active": True})

        if obsolete_vector_ids:
            await vector_adapter.delete(namespace, ids=obsolete_vector_ids)

        # Record version diff history
        await db.insert_one(
            "document_versions",
            {
                "id": str(uuid4()),
                "project_id": project_id,
                "document_id": document_id,
                "version": new_version,
                "previous_version": prev_version,
                "sha256": doc["sha256"],
                "unchanged_sections": unchanged_count,
                "changed_sections": changed_count,
                "added_sections": added_count,
                "removed_sections": removed_count,
                "reused_chunks": len(reused_chunks),
                "reembedded_chunks": len(to_embed_outputs),
                "config_fingerprint": fp,
                "reason": update_reason,
                "status": "ACTIVE",
                "created_at": utc_now_iso(),
            },
        )

        # Finalize document record
        await db.update_one(
            "documents",
            {"id": document_id},
            {
                "status": "COMPLETED",
                "progress": 100,
                "current_stage": "Indexed and ready for retrieval",
                "page_count": extracted.page_count,
                "section_count": len(new_section_docs),
                "chunk_count": len(new_chunk_docs),
                "embedding_count": len(new_chunk_docs),
                "analysis": analysis,
                "error": None,
                "last_processed_at": utc_now_iso(),
                "updated_at": utc_now_iso(),
            },
        )
        await refresh_project_counts(project_id)
        await job_manager.update_job(
            job_id,
            status="COMPLETED",
            progress=100,
            current_stage="COMPLETED",
            metadata={
                "chunks": len(new_chunk_docs),
                "reused_chunks": len(reused_chunks),
                "reembedded_chunks": len(to_embed_outputs),
            },
        )
    except Exception as exc:
        await db.update_one(
            "documents",
            {"id": document_id},
            {
                "status": "FAILED",
                "current_stage": "Processing failed",
                "error": str(exc)[:500],
                "updated_at": utc_now_iso(),
            },
        )
        raise

from __future__ import annotations

import asyncio
import json
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.config.settings import get_settings
from app.core.deps import get_current_user, verify_project_access
from app.core.jobs import job_manager
from app.core.storage import db, utc_now_iso
from app.ingestion.parser import sha256_bytes
from app.ingestion.pipeline import process_document_job, refresh_project_counts
from app.rag.providers import vector_adapter

router = APIRouter(tags=["documents", "jobs"])


def _validate_upload(filename: str | None, size: int) -> str:
    if not filename:
        raise HTTPException(status_code=400, detail="Filename is required.")
    s = get_settings()
    ext = Path(filename).suffix.lower()
    if ext not in s.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(s.ALLOWED_EXTENSIONS)}",
        )
    if size == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    max_bytes = s.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if size > max_bytes:
        raise HTTPException(status_code=413, detail=f"File exceeds maximum size of {s.MAX_UPLOAD_SIZE_MB} MB.")
    return ext.lstrip(".")


async def _verify_doc_access(document_id: str, user: dict) -> tuple[dict, dict]:
    doc = await db.find_one("documents", {"id": document_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    project = await verify_project_access(doc["project_id"], user)
    return doc, project


@router.get("/projects/{project_id}/documents")
async def list_documents(project: dict = Depends(verify_project_access)):
    items = await db.find_many("documents", {"project_id": project["id"]}, sort_by="created_at", descending=True)
    return {"items": items}


@router.post("/projects/{project_id}/documents", status_code=202)
async def upload_document(
    file: UploadFile = File(...),
    project: dict = Depends(verify_project_access),
):
    content = await file.read()
    file_type = _validate_upload(file.filename, len(content))
    file_hash = sha256_bytes(content)

    # Duplicate detection via cryptographic SHA-256 hash
    dup = await db.find_one("documents", {"project_id": project["id"], "sha256": file_hash})
    if dup:
        raise HTTPException(
            status_code=409,
            detail=f"Duplicate file detected: '{dup['filename']}' has identical content (SHA-256 match).",
        )

    safe_filename = Path(file.filename or "document").name
    file_id, storage_backend = await db.save_file(
        safe_filename,
        content,
        metadata={"project_id": project["id"], "sha256": file_hash},
    )

    now = utc_now_iso()
    doc = await db.insert_one(
        "documents",
        {
            "id": str(uuid4()),
            "project_id": project["id"],
            "workspace_id": project["workspace_id"],
            "filename": safe_filename,
            "file_type": file_type,
            "size_bytes": len(content),
            "sha256": file_hash,
            "status": "UPLOADED",
            "progress": 5,
            "current_stage": "Stored in knowledge base; queued for processing",
            "version": 1,
            "page_count": None,
            "section_count": 0,
            "chunk_count": 0,
            "embedding_count": 0,
            "storage_backend": storage_backend,
            "gridfs_file_id": file_id,
            "error": None,
            "analysis": None,
            "last_processed_at": None,
            "created_at": now,
            "updated_at": now,
        },
    )
    await refresh_project_counts(project["id"])

    job = await job_manager.create_job(
        project["id"],
        job_type="document_ingestion",
        initial_stage="QUEUED",
        metadata={"document_id": doc["id"], "filename": safe_filename},
    )
    job_manager.spawn(
        job["id"],
        lambda: process_document_job(
            job_id=job["id"],
            document_id=doc["id"],
            project_id=project["id"],
            is_update=False,
            update_reason="Initial upload ingestion",
        ),
    )
    return {"item": doc, "job": job, "mode": "mock" if get_settings().effective_mock_mode else "live"}


@router.get("/documents/{document_id}")
async def get_document(document_id: str, user: dict = Depends(get_current_user)):
    doc, _ = await _verify_doc_access(document_id, user)
    extracted = await db.find_one("extracted_documents", {"document_id": document_id, "version": doc.get("version", 1)})
    sections = await db.find_many("document_sections", {"document_id": document_id, "is_active": True}, sort_by="order", descending=False)
    chunks = await db.find_many("chunks", {"document_id": document_id, "is_active": True}, sort_by="chunk_index", descending=False)
    versions = await db.find_many("document_versions", {"document_id": document_id}, sort_by="version", descending=True)
    return {
        "item": doc,
        "extracted_text": (extracted or {}).get("raw_text", ""),
        "sections": sections,
        "chunks": chunks,
        "versions": versions,
    }


@router.post("/documents/{document_id}/reprocess", status_code=202)
async def reprocess_document(document_id: str, user: dict = Depends(get_current_user)):
    doc, project = await _verify_doc_access(document_id, user)
    new_ver = int(doc.get("version", 1)) + 1
    await db.update_one("documents", {"id": document_id}, {"status": "UPDATING", "progress": 5, "version": new_ver, "error": None})

    job = await job_manager.create_job(
        project["id"],
        job_type="document_reprocess",
        initial_stage="QUEUED",
        metadata={"document_id": document_id, "version": new_ver},
    )
    job_manager.spawn(
        job["id"],
        lambda: process_document_job(
            job_id=job["id"],
            document_id=document_id,
            project_id=project["id"],
            is_update=True,
            update_reason="Manual reprocess requested",
        ),
    )
    return {"item": await db.find_one("documents", {"id": document_id}), "job": job}


@router.post("/documents/{document_id}/versions", status_code=202)
async def upload_document_version(
    document_id: str,
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    """Incremental update endpoint: skips processing if SHA-256 unchanged, else diffs sections & chunks."""
    doc, project = await _verify_doc_access(document_id, user)
    content = await file.read()
    _validate_upload(file.filename, len(content))
    new_hash = sha256_bytes(content)

    if new_hash == doc.get("sha256"):
        return {
            "status": "unchanged",
            "message": "File SHA-256 is identical to active version; no reprocessing required.",
            "item": doc,
        }

    file_id, storage_backend = await db.save_file(
        doc["filename"],
        content,
        metadata={"project_id": project["id"], "document_id": document_id, "sha256": new_hash},
    )
    new_ver = int(doc.get("version", 1)) + 1
    await db.update_one(
        "documents",
        {"id": document_id},
        {
            "sha256": new_hash,
            "size_bytes": len(content),
            "gridfs_file_id": file_id,
            "storage_backend": storage_backend,
            "version": new_ver,
            "status": "UPDATING",
            "progress": 5,
            "current_stage": "Incremental diff queued",
            "updated_at": utc_now_iso(),
        },
    )

    job = await job_manager.create_job(
        project["id"],
        job_type="document_incremental_update",
        initial_stage="QUEUED",
        metadata={"document_id": document_id, "version": new_ver},
    )
    job_manager.spawn(
        job["id"],
        lambda: process_document_job(
            job_id=job["id"],
            document_id=document_id,
            project_id=project["id"],
            is_update=True,
            update_reason=f"Incremental update to v{new_ver}",
        ),
    )
    return {"status": "updating", "item": await db.find_one("documents", {"id": document_id}), "job": job}


@router.delete("/documents/{document_id}")
async def delete_document(document_id: str, user: dict = Depends(get_current_user)):
    doc, project = await _verify_doc_access(document_id, user)
    namespace = project.get("namespace") or f"proj-{project['id'][:8]}"
    chunks = await db.find_many("chunks", {"document_id": document_id})
    vector_ids = [c["vector_id"] for c in chunks if c.get("vector_id")]
    if vector_ids:
        try:
            await vector_adapter.delete(namespace, ids=vector_ids)
        except Exception:
            pass
    if doc.get("gridfs_file_id"):
        await db.delete_file(doc["gridfs_file_id"])

    await db.delete_many("chunks", {"document_id": document_id})
    await db.delete_many("document_sections", {"document_id": document_id})
    await db.delete_many("extracted_documents", {"document_id": document_id})
    await db.delete_many("document_versions", {"document_id": document_id})
    await db.delete_one("documents", {"id": document_id})

    # Remove stale evaluation questions referencing the deleted document
    eval_datasets = await db.find_many("evaluation_datasets", {"project_id": project["id"]})
    for ds in eval_datasets:
        remaining = [
            item
            for item in ds.get("items", [])
            if document_id not in (item.get("expected_doc_ids") or [])
        ]
        if len(remaining) != len(ds.get("items", [])):
            if not remaining:
                await db.delete_one("evaluation_datasets", {"id": ds["id"]})
            else:
                await db.update_one(
                    "evaluation_datasets",
                    {"id": ds["id"]},
                    {"items": remaining, "question_count": len(remaining)},
                )

    await refresh_project_counts(project["id"])
    return {"status": "deleted", "id": document_id}


@router.get("/jobs/{job_id}")
async def get_job(job_id: str, user: dict = Depends(get_current_user)):
    job = await db.find_one("jobs", {"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    await verify_project_access(job["project_id"], user)
    return {"item": job}


@router.get("/jobs/{job_id}/events")
async def stream_job_events(job_id: str, user: dict = Depends(get_current_user)):
    job = await db.find_one("jobs", {"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    await verify_project_access(job["project_id"], user)

    async def event_gen():
        yield f"data: {json.dumps(job)}\n\n"
        if job["status"] in ("COMPLETED", "FAILED"):
            return
        q = job_manager.subscribe(job_id)
        try:
            while True:
                try:
                    ev = await asyncio.wait_for(q.get(), timeout=20.0)
                    yield f"data: {json.dumps(ev)}\n\n"
                    if ev.get("status") in ("COMPLETED", "FAILED"):
                        break
                except asyncio.TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            job_manager.unsubscribe(job_id, q)

    return StreamingResponse(event_gen(), media_type="text/event-stream")

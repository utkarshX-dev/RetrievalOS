from __future__ import annotations

import math
import re
import time
from typing import Any
from uuid import uuid4

from app.config.settings import get_settings
from app.core.cache import cache
from app.core.storage import db, utc_now_iso
from app.rag.providers import embedding_adapter, llm_adapter, vector_adapter
from app.rag.tools import execute_web_search, execute_web_fetch, format_web_context, needs_external_evidence


def _keyword_score(query: str, text: str) -> float:
    q_terms = {w for w in re.findall(r"[a-z0-9]{2,}", query.lower()) if w not in {"the", "and", "for", "with", "that", "this", "what", "how", "is", "are", "of", "in", "to"}}
    if not q_terms:
        return 0.0
    t_terms = set(re.findall(r"[a-z0-9]{2,}", text.lower()))
    if not t_terms:
        return 0.0
    return round(len(q_terms & t_terms) / len(q_terms), 4)


def _rerank_candidates(query: str, candidates: list[dict[str, Any]], top_n: int) -> list[dict[str, Any]]:
    """Deterministic lexical + dense hybrid reranker (explicitly labeled as local reranker)."""
    reranked = []
    for c in candidates:
        kw = _keyword_score(query, c["text"])
        vec = float(c.get("vector_score", 0.0))
        combined = round(0.62 * vec + 0.38 * kw, 4)
        item = dict(c)
        item["rerank_score"] = combined
        reranked.append(item)
    reranked.sort(key=lambda x: x["rerank_score"], reverse=True)
    return reranked[:top_n]


async def get_active_pipeline_config(project: dict[str, Any]) -> tuple[dict[str, Any], str, str]:
    """Returns (config_dict, version_id, version_label)."""
    active_vid = project.get("active_pipeline_version_id")
    if active_vid:
        ver = await db.find_one("pipeline_versions", {"id": active_vid, "project_id": project["id"]})
        if ver:
            return ver["config"], ver["id"], ver.get("label", f"v{ver.get('version_number', 1)}")

    versions = await db.find_many("pipeline_versions", {"project_id": project["id"]}, sort_by="version_number", descending=True, limit=1)
    if versions:
        v = versions[0]
        return v["config"], v["id"], v.get("label", f"v{v.get('version_number', 1)}")

    default_cfg = {
        "chunking_strategy": "structure_aware",
        "chunk_size": 800,
        "chunk_overlap": 120,
        "embedding_model": project.get("embedding_model", "llama-text-embed-v2"),
        "embedding_dimensions": int(project.get("embedding_dimensions", 1024)),
        "vector_namespace": project.get("namespace", f"proj-{project['id'][:8]}"),
        "retrieval_strategy": "hybrid",
        "top_k": 5,
        "reranking_enabled": True,
        "rerank_top_n": 4,
        "metadata_filters": {},
        "llm_model": project.get("llm_model", "openai/gpt-oss-120b"),
        "temperature": 0.1,
        "max_tokens": 700,
    }
    return default_cfg, "default", "v0 (default)"


async def execute_rag_query(
    *,
    project: dict[str, Any],
    query: str,
    config_override: dict[str, Any] | None = None,
    pipeline_version_id: str | None = None,
    pipeline_label: str | None = None,
    source: str = "playground",
    deployment_id: str | None = None,
    log_query: bool = True,
) -> dict[str, Any]:
    """Executes the full RAG pipeline with inspectable trace, citations, and cost calculation."""
    settings = get_settings()
    t0 = time.perf_counter()
    query_id = str(uuid4())
    assistant_mode = project.get("assistant_mode", "knowledge")

    if assistant_mode == "general":
        web_citations: list[dict[str, Any]] = []
        web_context = ""
        tool_results: list[dict[str, Any]] = []
        if needs_external_evidence(query):
            search = execute_web_search(query, max_results=5)
            tool_results.append({"tool": "web_search", "success": bool(search.get("success")), "error": search.get("error")})
            web_context, web_citations = format_web_context(search)
            if search.get("success"):
                first_url = next((r.get("url") for r in search.get("results", []) if r.get("url")), None)
                if first_url:
                    fetched = execute_web_fetch(first_url)
                    tool_results.append({"tool": "web_fetch", "success": bool(fetched.get("success")), "error": fetched.get("error")})
                    if fetched.get("success"):
                        fetched_text = fetched.get("content", "")
                        web_context = (
                            f"[Web Source 1: {fetched.get('title') or first_url} | {first_url}]\n"
                            f"{fetched_text[:12000]}"
                            + ("\n\n" + web_context if web_context else "")
                        )

        llm_model = project.get("llm_model", "openai/gpt-oss-120b")
        valid_llms = {m["id"] for m in settings.LLM_MODELS}
        if llm_model not in valid_llms:
            llm_model = settings.LLM_MODELS[0]["id"]
        answer, prompt_tokens, completion_tokens, llm_mode = await llm_adapter.generate_general(
            query=query,
            model=llm_model,
            temperature=0.2,
            max_tokens=900,
            web_context=web_context,
            web_citations=web_citations,
        )
        latency_ms = int(round((time.perf_counter() - t0) * 1000))
        citations = web_citations
        trace = {
            "query_id": query_id,
            "assistant_mode": "general",
            "original_query": query,
            "tool_results": tool_results,
            "answer": answer,
            "citations": citations,
            "latency_ms": max(1, latency_ms),
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
            "estimated_cost_usd": 0.0,
            "grounded": True,
            "mode": llm_mode,
            "cache_hit": False,
            "retrieved_candidates": [],
        }
        if log_query:
            await db.insert_one(
                "query_logs",
                {
                    "id": query_id,
                    "project_id": project["id"],
                    "deployment_id": deployment_id,
                    "source": source,
                    "query": query,
                    "answer_preview": answer[:220],
                    "status": "SUCCESS",
                    "latency_ms": trace["latency_ms"],
                    "tokens_used": trace["total_tokens"],
                    "estimated_cost_usd": 0.0,
                    "pipeline_version_id": "general",
                    "pipeline_label": "General Assistant",
                    "retrieved_docs": [],
                    "feedback": None,
                    "error": None,
                    "trace": trace,
                    "created_at": utc_now_iso(),
                },
            )
            await db.update_one(
                "projects",
                {"id": project["id"]},
                {"query_count": int(project.get("query_count", 0)) + 1, "updated_at": utc_now_iso()},
            )
        return trace

    base_cfg, default_vid, default_label = await get_active_pipeline_config(project)
    cfg = dict(base_cfg)
    if config_override:
        cfg.update(config_override)
    vid = pipeline_version_id or default_vid
    vlabel = pipeline_label or default_label

    namespace = cfg.get("vector_namespace") or project.get("namespace") or f"proj-{project['id'][:8]}"
    emb_model = cfg.get("embedding_model", "llama-text-embed-v2")
    emb_dims = int(cfg.get("embedding_dimensions", 1024))
    top_k = max(1, min(20, int(cfg.get("top_k", 5))))
    rerank_enabled = bool(cfg.get("reranking_enabled", False))
    rerank_top_n = max(1, min(top_k, int(cfg.get("rerank_top_n", top_k))))
    retrieval_strategy = cfg.get("retrieval_strategy", "dense")

    # Guard against dimension mismatch between pipeline config and indexed chunks
    sample_chunk = await db.find_one("chunks", {"project_id": project["id"], "is_active": True})
    if sample_chunk and sample_chunk.get("embedding_dimensions"):
        indexed_dims = int(sample_chunk["embedding_dimensions"])
        if indexed_dims != emb_dims:
            emb_dims = indexed_dims
            emb_model = sample_chunk.get("embedding_model", emb_model)

    # Optional Upstash Redis query cache (skipped for override experiments/evals so benchmarks stay exact)
    cache_key: str | None = None
    if cache.is_configured and not config_override and log_query:
        epoch = await cache.get_project_epoch(project["id"])
        cfg_sig = f"{emb_model}:{emb_dims}:{retrieval_strategy}:{top_k}:{rerank_enabled}:{rerank_top_n}:{cfg.get('llm_model', '')}"
        cache_key = cache.build_query_cache_key(
            project_id=project["id"],
            epoch=epoch,
            pipeline_version_id=vid,
            query=query,
            config_signature=cfg_sig,
        )
        cached = await cache.get_json(cache_key)
        if cached:
            latency_ms = max(1, int(round((time.perf_counter() - t0) * 1000)))
            cached_trace = {
                **cached,
                "query_id": query_id,
                "latency_ms": latency_ms,
                "cache_hit": True,
            }
            await db.insert_one(
                "query_logs",
                {
                    "id": query_id,
                    "project_id": project["id"],
                    "deployment_id": deployment_id,
                    "source": source,
                    "query": query,
                    "answer_preview": cached_trace["answer"][:220],
                    "status": "SUCCESS" if cached_trace.get("grounded") else "UNANSWERED",
                    "latency_ms": latency_ms,
                    "tokens_used": 0,
                    "estimated_cost_usd": 0.0,
                    "pipeline_version_id": vid,
                    "pipeline_label": vlabel,
                    "retrieved_docs": sorted({c["document_name"] for c in cached_trace.get("retrieved_candidates", [])}),
                    "feedback": None,
                    "error": None,
                    "trace": cached_trace,
                    "created_at": utc_now_iso(),
                },
            )
            await db.update_one(
                "projects",
                {"id": project["id"]},
                {"query_count": int(project.get("query_count", 0)) + 1, "updated_at": utc_now_iso()},
            )
            if deployment_id:
                dep = await db.find_one("deployments", {"id": deployment_id})
                if dep:
                    await db.update_one(
                        "deployments",
                        {"id": deployment_id},
                        {"total_queries": int(dep.get("total_queries", 0)) + 1, "updated_at": utc_now_iso()},
                    )
            return cached_trace

    # Step 1: Embed query
    q_vecs, emb_mode = await embedding_adapter.embed_texts(
        [query],
        model=emb_model,
        dimensions=emb_dims,
        input_type="query",
    )
    q_vec = q_vecs[0]

    # Step 2: Vector search (strictly scoped by namespace & project_id metadata)
    filter_meta = {"project_id": project["id"], "is_active": True}
    for fk, fv in (cfg.get("metadata_filters") or {}).items():
        if fv:
            filter_meta[fk] = fv

    fetch_k = top_k * 2 if retrieval_strategy == "hybrid" or rerank_enabled else top_k
    matches, vec_mode = await vector_adapter.query(
        namespace,
        q_vec,
        top_k=fetch_k,
        filter_meta=filter_meta,
        query_text=query,
    )

    # Step 3: Hydrate chunk text from MongoDB / storage (Pinecone never sole source of truth)
    candidates: list[dict[str, Any]] = []
    doc_name_cache: dict[str, str] = {}
    for m in matches:
        chunk_id = m.get("metadata", {}).get("chunk_id") or m["id"]
        chunk = await db.find_one("chunks", {"id": chunk_id, "project_id": project["id"], "is_active": True})
        if not chunk:
            # Fallback lookup by vector_id for schema-based document indexes returning _id
            chunk = await db.find_one("chunks", {"vector_id": m["id"], "project_id": project["id"], "is_active": True})
        if not chunk:
            continue
        doc_id = chunk["document_id"]
        if doc_id not in doc_name_cache:
            doc_rec = await db.find_one("documents", {"id": doc_id})
            doc_name_cache[doc_id] = doc_rec["filename"] if doc_rec else "Document"
        candidates.append(
            {
                "chunk_id": chunk["id"],
                "document_id": doc_id,
                "document_name": doc_name_cache[doc_id],
                "heading_path": chunk.get("heading_path", "Section"),
                "text": chunk["text"],
                "vector_score": float(m.get("score", 0.0)),
                "rerank_score": None,
            }
        )

    # Hybrid keyword boost from project's active chunks if vector matches are sparse
    if retrieval_strategy == "hybrid":
        active_chunks = await db.find_many("chunks", {"project_id": project["id"], "is_active": True}, limit=200)
        existing_ids = {c["chunk_id"] for c in candidates}
        for c in active_chunks:
            kw = _keyword_score(query, c["text"])
            if kw > 0 and c["id"] not in existing_ids:
                doc_id = c["document_id"]
                if doc_id not in doc_name_cache:
                    doc_rec = await db.find_one("documents", {"id": doc_id})
                    doc_name_cache[doc_id] = doc_rec["filename"] if doc_rec else "Document"
                candidates.append(
                    {
                        "chunk_id": c["id"],
                        "document_id": doc_id,
                        "document_name": doc_name_cache[doc_id],
                        "heading_path": c.get("heading_path", "Section"),
                        "text": c["text"],
                        "vector_score": round(kw * 0.65, 4),
                        "rerank_score": None,
                    }
                )
        candidates.sort(key=lambda x: x["vector_score"], reverse=True)
        candidates = candidates[:fetch_k]

    # Step 4: Optional Reranking
    if rerank_enabled and candidates:
        selected = _rerank_candidates(query, candidates, rerank_top_n)
    else:
        selected = candidates[:top_k]

    external_tool_results: list[dict[str, Any]] = []
    web_citations: list[dict[str, Any]] = []
    if assistant_mode == "hybrid" and needs_external_evidence(query):
        search = execute_web_search(query, max_results=5)
        external_tool_results.append({"tool": "web_search", "success": bool(search.get("success")), "error": search.get("error")})
        web_context, web_citations = format_web_context(search)
        if search.get("success"):
            first_url = next((r.get("url") for r in search.get("results", []) if r.get("url")), None)
            if first_url:
                fetched = execute_web_fetch(first_url)
                external_tool_results.append({"tool": "web_fetch", "success": bool(fetched.get("success")), "error": fetched.get("error")})
                if fetched.get("success"):
                    web_context = (
                        f"[Web Source 1: {fetched.get('title') or first_url} | {first_url}]\n"
                        f"{fetched.get('content', '')[:12000]}"
                        + ("\n\n" + web_context if web_context else "")
                    )
        if web_context:
            selected = [
                {
                    "chunk_id": f"web-{query_id}",
                    "document_id": "public-web",
                    "document_name": "Public Web",
                    "heading_path": "Web search context",
                    "text": web_context,
                    "vector_score": 0.0,
                    "rerank_score": None,
                },
                *selected,
            ]

    # Step 5: LLM Generation (Groq or grounded mock fallback)
    llm_model = cfg.get("llm_model", "openai/gpt-oss-120b")
    # Automatically map legacy unavailable model IDs to the first configured model
    valid_llms = {m["id"] for m in settings.LLM_MODELS}
    if llm_model not in valid_llms:
        llm_model = settings.LLM_MODELS[0]["id"]
    answer, prompt_tokens, completion_tokens, llm_mode = await llm_adapter.generate(
        query=query,
        context_blocks=selected,
        model=llm_model,
        temperature=float(cfg.get("temperature", 0.1)),
        max_tokens=int(cfg.get("max_tokens", 700)),
        system_instructions=cfg.get("system_instructions"),
    )

    latency_ms = int(round((time.perf_counter() - t0) * 1000))
    total_tokens = prompt_tokens + completion_tokens
    cost_in, cost_out = settings.get_llm_pricing(llm_model)
    est_cost = round((prompt_tokens / 1_000_000) * cost_in + (completion_tokens / 1_000_000) * cost_out, 6)

    citations = [
        {
            "index": i + 1,
            "chunk_id": c["chunk_id"],
            "document_id": c["document_id"],
            "document_name": c["document_name"],
            "heading_path": c["heading_path"],
            "excerpt": c["text"][:280] + ("..." if len(c["text"]) > 280 else ""),
            "score": c["rerank_score"] if c.get("rerank_score") is not None else c["vector_score"],
        }
        for i, c in enumerate(selected)
        if c["document_id"] != "public-web"
    ]
    for offset, web in enumerate(web_citations, start=1):
        web = dict(web)
        web["index"] = offset
        citations.append(web)

    effective_mode = "live" if (emb_mode == "live" and vec_mode == "live" and llm_mode == "live") else "mock"
    grounded = bool(selected) and "do not have sufficient evidence" not in answer.lower() and "do not contain strong evidence" not in answer.lower()

    trace = {
        "query_id": query_id,
        "assistant_mode": assistant_mode,
        "original_query": query,
        "tool_results": external_tool_results,
        "embedding_model": emb_model,
        "embedding_status": f"{emb_mode.upper()} ({emb_dims}d)",
        "retrieved_candidates": selected,
        "reranking_enabled": rerank_enabled,
        "context_preview": "\n---\n".join(c["text"][:320] for c in selected)[:1600],
        "answer": answer,
        "citations": citations,
        "pipeline_version_id": vid,
        "pipeline_label": vlabel,
        "latency_ms": max(1, latency_ms),
        "prompt_tokens": prompt_tokens,
        "completion_tokens": completion_tokens,
        "total_tokens": total_tokens,
        "estimated_cost_usd": est_cost,
        "grounded": grounded,
        "mode": effective_mode,
        "cache_hit": False,
    }

    if cache_key and cache.is_configured and selected:
        await cache.set_json(cache_key, trace, ttl_seconds=settings.QUERY_CACHE_TTL_SECONDS)

    if log_query:
        await db.insert_one(
            "query_logs",
            {
                "id": query_id,
                "project_id": project["id"],
                "deployment_id": deployment_id,
                "source": source,
                "query": query,
                "answer_preview": answer[:220],
                "status": "SUCCESS" if grounded else "UNANSWERED",
                "latency_ms": max(1, latency_ms),
                "tokens_used": total_tokens,
                "estimated_cost_usd": est_cost,
                "pipeline_version_id": vid,
                "pipeline_label": vlabel,
                "retrieved_docs": sorted({c["document_name"] for c in selected}),
                "feedback": None,
                "error": None,
                "trace": trace,
                "created_at": utc_now_iso(),
            },
        )
        await db.update_one(
            "projects",
            {"id": project["id"]},
            {
                "query_count": int(project.get("query_count", 0)) + 1,
                "updated_at": utc_now_iso(),
            },
        )
        if deployment_id:
            dep = await db.find_one("deployments", {"id": deployment_id})
            if dep:
                await db.update_one(
                    "deployments",
                    {"id": deployment_id},
                    {"total_queries": int(dep.get("total_queries", 0)) + 1, "updated_at": utc_now_iso()},
                )

    return trace

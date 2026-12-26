from __future__ import annotations

import re
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.config.settings import get_settings
from app.core.deps import get_current_user, get_user_workspace_ids, verify_project_access
from app.core.storage import db, utc_now_iso
from app.rag.providers import vector_adapter

router = APIRouter(tags=["projects", "dashboard"])


class ProjectConstraintsIn(BaseModel):
    quality_target: Literal["balanced", "high", "maximum"] = "high"
    max_latency_ms: int = Field(default=1200, ge=150, le=10000)
    cost_target: Literal["low", "balanced", "performance"] = "balanced"


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str = Field(default="", max_length=1000)
    use_case: str = Field(default="Knowledge Assistant", max_length=120)
    assistant_mode: Literal["general", "knowledge", "hybrid"] = "knowledge"
    llm_provider: str = Field(default="groq")
    llm_model: str = Field(default="openai/gpt-oss-120b")
    embedding_provider: str = Field(default="pinecone")
    embedding_model: str = Field(default="llama-text-embed-v2")
    embedding_dimensions: int = Field(default=1024)
    vector_db: str = Field(default="pinecone")
    constraints: ProjectConstraintsIn = Field(default_factory=ProjectConstraintsIn)
    workspace_id: str | None = None


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=1000)
    use_case: str | None = Field(default=None, max_length=120)
    assistant_mode: Literal["general", "knowledge", "hybrid"] | None = None
    llm_model: str | None = None
    constraints: ProjectConstraintsIn | None = None


def _validate_models(llm_model: str, emb_model: str, emb_dims: int) -> None:
    s = get_settings()
    valid_llms = {m["id"] for m in s.LLM_MODELS}
    if llm_model not in valid_llms:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported LLM model '{llm_model}'. Supported models: {', '.join(sorted(valid_llms))}",
        )
    emb_cfg = next((m for m in s.EMBEDDING_MODELS if m["id"] == emb_model), None)
    if not emb_cfg:
        valid_embs = ", ".join(m["id"] for m in s.EMBEDDING_MODELS)
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported embedding model '{emb_model}'. Supported: {valid_embs}.",
        )
    if emb_dims not in emb_cfg["dimensions"]:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported embedding dimension {emb_dims} for {emb_model}. Allowed: {emb_cfg['dimensions']}",
        )


@router.get("/dashboard/summary")
async def dashboard_summary(user: dict = Depends(get_current_user)):
    ws_ids = await get_user_workspace_ids(user["id"])
    projects = []
    for wid in ws_ids:
        projects.extend(await db.find_many("projects", {"workspace_id": wid}, sort_by="updated_at", descending=True))

    project_ids = [p["id"] for p in projects]
    total_docs = 0
    total_chunks = 0
    total_queries = 0
    active_deployments = 0
    all_runs = []
    all_exps = []
    all_queries = []

    for pid in project_ids:
        total_docs += await db.count("documents", {"project_id": pid})
        total_chunks += await db.count("chunks", {"project_id": pid, "is_active": True})
        total_queries += await db.count("query_logs", {"project_id": pid})
        active_deployments += await db.count("deployments", {"project_id": pid, "status": {"$in": ["PUBLISHED", "TESTING"]}})
        all_runs.extend(await db.find_many("agent_runs", {"project_id": pid}, sort_by="started_at", descending=True, limit=5))
        all_exps.extend(await db.find_many("experiments", {"project_id": pid}, sort_by="created_at", descending=True, limit=5))
        all_queries.extend(await db.find_many("query_logs", {"project_id": pid}, sort_by="created_at", descending=True, limit=5))

    all_runs.sort(key=lambda r: r.get("started_at", ""), reverse=True)
    all_exps.sort(key=lambda e: e.get("created_at", ""), reverse=True)
    all_queries.sort(key=lambda q: q.get("created_at", ""), reverse=True)

    latencies = [q["latency_ms"] for q in all_queries if q.get("latency_ms")]
    avg_latency = int(round(sum(latencies) / len(latencies))) if latencies else 0

    health = {
        "healthy": sum(1 for p in projects if p.get("pipeline_status") == "READY"),
        "ready_to_deploy": sum(1 for p in projects if p.get("pipeline_status") == "READY" and p.get("chunk_count", 0) > 0),
        "draft": sum(1 for p in projects if p.get("pipeline_status") in ("DRAFT", "EMPTY", None)),
        "failed": sum(1 for p in projects if p.get("pipeline_status") == "FAILED"),
    }

    s = get_settings()
    return {
        "total_projects": len(projects),
        "total_documents": total_docs,
        "total_chunks": total_chunks,
        "total_queries": total_queries,
        "active_deployments": active_deployments,
        "avg_latency_ms": avg_latency,
        "mode": "mock" if s.effective_mock_mode else "live",
        "storage_mode": db.storage_mode,
        "recent_projects": projects[:6],
        "recent_agent_runs": all_runs[:6],
        "recent_experiments": all_exps[:5],
        "recent_queries": all_queries[:6],
        "pipeline_health": health,
    }


@router.get("/projects")
async def list_projects(
    search: str | None = Query(default=None),
    status: str | None = Query(default=None),
    user: dict = Depends(get_current_user),
):
    ws_ids = await get_user_workspace_ids(user["id"])
    items = []
    for wid in ws_ids:
        items.extend(await db.find_many("projects", {"workspace_id": wid}, sort_by="created_at", descending=True))
    if search:
        q = search.lower()
        items = [p for p in items if q in p["name"].lower() or q in (p.get("description") or "").lower()]
    if status and status != "ALL":
        items = [p for p in items if p.get("pipeline_status", "").upper() == status.upper()]
    items.sort(key=lambda p: p.get("updated_at", ""), reverse=True)
    return {"items": items}


@router.post("/projects", status_code=201)
async def create_project(body: ProjectCreate, user: dict = Depends(get_current_user)):
    _validate_models(body.llm_model, body.embedding_model, body.embedding_dimensions)

    ws_ids = await get_user_workspace_ids(user["id"])
    ws_id = body.workspace_id or user.get("default_workspace_id") or (ws_ids[0] if ws_ids else None)
    if not ws_id or ws_id not in ws_ids:
        raise HTTPException(status_code=403, detail="Invalid workspace for project creation.")

    project_id = str(uuid4())
    slug = re.sub(r"[^a-z0-9]+", "-", body.name.lower()).strip("-")[:24] or "project"
    namespace = f"{slug}-{project_id[:8]}"
    now = utc_now_iso()

    project = await db.insert_one(
        "projects",
        {
            "id": project_id,
            "workspace_id": ws_id,
            "owner_id": user["id"],
            "name": body.name.strip(),
            "description": body.description.strip(),
            "use_case": body.use_case.strip(),
            "assistant_mode": body.assistant_mode,
            "llm_provider": "groq",
            "llm_model": body.llm_model,
            "embedding_provider": "pinecone",
            "embedding_model": body.embedding_model,
            "embedding_dimensions": body.embedding_dimensions,
            "vector_db": "pinecone",
            "namespace": namespace,
            "constraints": body.constraints.model_dump(),
            "pipeline_status": "DRAFT",
            "active_pipeline_version_id": None,
            "document_count": 0,
            "chunk_count": 0,
            "query_count": 0,
            "created_at": now,
            "updated_at": now,
        },
    )
    return {"item": project}


@router.get("/projects/{project_id}")
async def get_project(project: dict = Depends(verify_project_access)):
    return {"item": project}


@router.patch("/projects/{project_id}")
async def update_project(body: ProjectUpdate, project: dict = Depends(verify_project_access)):
    updates: dict = {"updated_at": utc_now_iso()}
    if body.name is not None:
        updates["name"] = body.name.strip()
    if body.description is not None:
        updates["description"] = body.description.strip()
    if body.use_case is not None:
        updates["use_case"] = body.use_case.strip()
    if body.assistant_mode is not None:
        updates["assistant_mode"] = body.assistant_mode
    if body.llm_model is not None:
        _validate_models(body.llm_model, project["embedding_model"], project["embedding_dimensions"])
        updates["llm_model"] = body.llm_model
    if body.constraints is not None:
        updates["constraints"] = body.constraints.model_dump()
    updated = await db.update_one("projects", {"id": project["id"]}, updates)
    return {"item": updated}


@router.delete("/projects/{project_id}", status_code=200)
async def delete_project(project: dict = Depends(verify_project_access)):
    pid = project["id"]
    docs = await db.find_many("documents", {"project_id": pid})
    for d in docs:
        if d.get("gridfs_file_id"):
            await db.delete_file(d["gridfs_file_id"])

    namespace = project.get("namespace")
    if namespace:
        try:
            await vector_adapter.delete(namespace, filter_meta={"project_id": pid})
        except Exception:
            pass

    for col in [
        "documents",
        "document_versions",
        "extracted_documents",
        "document_sections",
        "chunks",
        "pipelines",
        "pipeline_versions",
        "agent_runs",
        "agent_decisions",
        "experiments",
        "evaluation_datasets",
        "evaluation_runs",
        "deployments",
        "api_keys",
        "conversations",
        "query_logs",
        "jobs",
    ]:
        await db.delete_many(col, {"project_id": pid})

    await db.delete_one("projects", {"id": pid})
    return {"status": "deleted", "id": pid}

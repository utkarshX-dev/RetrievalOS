from __future__ import annotations

from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.agents.orchestrator import AGENT_CATALOG, ValidatedPipelineProposal, _build_stages, run_autonomous_pipeline_build
from app.config.settings import get_settings
from app.core.deps import get_current_user, verify_project_access
from app.core.jobs import job_manager
from app.core.storage import db, utc_now_iso

router = APIRouter(tags=["pipeline", "agents"])


class PipelineConfigPatch(BaseModel):
    chunking_strategy: str | None = None
    chunk_size: int | None = Field(default=None, ge=200, le=4000)
    chunk_overlap: int | None = Field(default=None, ge=0, le=1000)
    embedding_dimensions: int | None = None
    retrieval_strategy: str | None = None
    top_k: int | None = Field(default=None, ge=1, le=20)
    reranking_enabled: bool | None = None
    rerank_top_n: int | None = Field(default=None, ge=1, le=20)
    llm_model: str | None = None
    temperature: float | None = Field(default=None, ge=0.0, le=1.0)
    max_tokens: int | None = Field(default=None, ge=128, le=4096)


class RollbackRequest(BaseModel):
    version_id: str


@router.get("/projects/{project_id}/pipeline")
async def get_pipeline(project: dict = Depends(verify_project_access)):
    pipeline = await db.find_one("pipelines", {"project_id": project["id"]})
    versions = await db.find_many("pipeline_versions", {"project_id": project["id"]}, sort_by="version_number", descending=True)
    active_ver = None
    if pipeline and pipeline.get("active_version_id"):
        active_ver = next((v for v in versions if v["id"] == pipeline["active_version_id"]), None)
    if not active_ver and versions:
        active_ver = versions[0]
    return {
        "pipeline": {
            "id": pipeline["id"] if pipeline else None,
            "project_id": project["id"],
            "status": pipeline["status"] if pipeline else project.get("pipeline_status", "DRAFT"),
            "active_version_id": active_ver["id"] if active_ver else None,
            "active_version": active_ver,
            "version_count": len(versions),
            "updated_at": pipeline["updated_at"] if pipeline else project["updated_at"],
        },
        "versions": versions,
    }


@router.post("/projects/{project_id}/pipeline/build", status_code=201)
async def build_pipeline(project: dict = Depends(verify_project_access)):
    job = await job_manager.create_job(project["id"], job_type="pipeline_build", initial_stage="RUNNING")
    version = await run_autonomous_pipeline_build(project_id=project["id"], job_id=job["id"])
    return {"item": version, "job": await db.find_one("jobs", {"id": job["id"]})}


@router.patch("/projects/{project_id}/pipeline/config")
async def update_pipeline_config(body: PipelineConfigPatch, project: dict = Depends(verify_project_access)):
    pipeline = await db.find_one("pipelines", {"project_id": project["id"]})
    versions = await db.find_many("pipeline_versions", {"project_id": project["id"]}, sort_by="version_number", descending=True)
    base_cfg = versions[0]["config"] if versions else {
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
    merged = dict(base_cfg)
    for k, v in body.model_dump(exclude_none=True).items():
        merged[k] = v

    validated = ValidatedPipelineProposal(**merged).model_dump()
    if not pipeline:
        pipeline = await db.insert_one(
            "pipelines",
            {
                "id": str(uuid4()),
                "project_id": project["id"],
                "status": "READY",
                "active_version_id": None,
                "version_count": 0,
                "updated_at": utc_now_iso(),
            },
        )
    next_num = (int(versions[0]["version_number"]) + 1) if versions else 1
    docs_count = await db.count("documents", {"project_id": project["id"]})
    chunks_count = await db.count("chunks", {"project_id": project["id"], "is_active": True})

    await db.update_many("pipeline_versions", {"project_id": project["id"], "lifecycle_state": "active"}, {"lifecycle_state": "selected"})
    version = await db.insert_one(
        "pipeline_versions",
        {
            "id": str(uuid4()),
            "pipeline_id": pipeline["id"],
            "project_id": project["id"],
            "version_number": next_num,
            "label": f"v{next_num} · {validated['chunking_strategy']} + {validated['retrieval_strategy']} (manual)",
            "lifecycle_state": "active",
            "config": validated,
            "stages": _build_stages(validated, docs_count, chunks_count, {}, {}),
            "metrics": None,
            "reasoning": "Manual configuration update validated by schema rules.",
            "mode": "mock" if get_settings().effective_mock_mode else "live",
            "created_at": utc_now_iso(),
        },
    )
    await db.update_one("pipelines", {"id": pipeline["id"]}, {"active_version_id": version["id"], "version_count": next_num, "status": "READY", "updated_at": utc_now_iso()})
    await db.update_one("projects", {"id": project["id"]}, {"active_pipeline_version_id": version["id"], "pipeline_status": "READY", "updated_at": utc_now_iso()})
    return {"item": version}


@router.get("/projects/{project_id}/pipeline/versions")
async def list_pipeline_versions(project: dict = Depends(verify_project_access)):
    items = await db.find_many("pipeline_versions", {"project_id": project["id"]}, sort_by="version_number", descending=True)
    return {"items": items}


@router.post("/projects/{project_id}/pipeline/rollback")
async def rollback_pipeline(body: RollbackRequest, project: dict = Depends(verify_project_access)):
    target = await db.find_one("pipeline_versions", {"id": body.version_id, "project_id": project["id"]})
    if not target:
        raise HTTPException(status_code=404, detail="Pipeline version not found")
    await db.update_many("pipeline_versions", {"project_id": project["id"], "lifecycle_state": "active"}, {"lifecycle_state": "archived"})
    updated = await db.update_one("pipeline_versions", {"id": target["id"]}, {"lifecycle_state": "active"})
    await db.update_one("pipelines", {"project_id": project["id"]}, {"active_version_id": target["id"], "updated_at": utc_now_iso()})
    await db.update_one("projects", {"id": project["id"]}, {"active_pipeline_version_id": target["id"], "updated_at": utc_now_iso()})
    return {"item": updated}


@router.get("/projects/{project_id}/agents")
async def list_agents(project: dict = Depends(verify_project_access)):
    runs = await db.find_many("agent_runs", {"project_id": project["id"]}, sort_by="started_at", descending=True)
    profiles = []
    for meta in AGENT_CATALOG:
        latest = next((r for r in runs if r["agent_key"] == meta["key"]), None)
        profiles.append(
            {
                **meta,
                "status": latest["status"] if latest else "IDLE",
                "last_run_at": latest["completed_at"] if latest else None,
                "last_summary": latest["summary"] if latest else "Waiting for a pipeline or optimization job",
            }
        )
    return {"items": profiles}


@router.get("/projects/{project_id}/agents/runs")
async def list_agent_runs(project: dict = Depends(verify_project_access)):
    runs = await db.find_many("agent_runs", {"project_id": project["id"]}, sort_by="started_at", descending=True, limit=50)
    return {"items": runs}


@router.get("/agent-runs/{run_id}")
async def get_agent_run(run_id: str, user: dict = Depends(get_current_user)):
    run = await db.find_one("agent_runs", {"id": run_id})
    if not run:
        raise HTTPException(status_code=404, detail="Agent run not found")
    await verify_project_access(run["project_id"], user)
    return {"item": run}

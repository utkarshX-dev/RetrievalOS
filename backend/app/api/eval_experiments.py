from __future__ import annotations

from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.agents.orchestrator import ValidatedPipelineProposal, _build_stages
from app.core.deps import get_current_user, verify_project_access
from app.core.storage import db, utc_now_iso
from app.evaluation.engine import generate_evaluation_dataset, run_evaluation
from app.experiments.runner import create_experiment_record, execute_experiment

router = APIRouter(tags=["evaluation", "experiments"])


class GenerateDatasetRequest(BaseModel):
    max_questions: int = Field(default=8, ge=2, le=30)


class RunEvaluationRequest(BaseModel):
    dataset_id: str | None = None
    pipeline_version_id: str | None = None


class CreateExperimentRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str = Field(default="", max_length=500)
    dataset_id: str | None = None
    candidate_configs: list[dict[str, Any]] | None = None


class SelectWinnerRequest(BaseModel):
    candidate_id: str


@router.get("/projects/{project_id}/evaluations")
async def list_evaluations(project: dict = Depends(verify_project_access)):
    runs = await db.find_many("evaluation_runs", {"project_id": project["id"]}, sort_by="created_at", descending=True)
    datasets = await db.find_many("evaluation_datasets", {"project_id": project["id"]})
    datasets.sort(key=lambda dataset: int(dataset.get("version", 0)), reverse=True)
    return {"runs": runs, "datasets": datasets}


@router.post("/projects/{project_id}/evaluations/generate-dataset", status_code=201)
async def create_eval_dataset(body: GenerateDatasetRequest, project: dict = Depends(verify_project_access)):
    try:
        ds = await generate_evaluation_dataset(project["id"], max_questions=body.max_questions)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {"item": ds}


@router.post("/projects/{project_id}/evaluations/run", status_code=201)
async def trigger_evaluation(body: RunEvaluationRequest, project: dict = Depends(verify_project_access)):
    try:
        run = await run_evaluation(
            project=project,
            dataset_id=body.dataset_id,
            pipeline_version_id=body.pipeline_version_id,
            persist=True,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {"item": run}


@router.get("/evaluations/{evaluation_id}")
async def get_evaluation(evaluation_id: str, user: dict = Depends(get_current_user)):
    ev = await db.find_one("evaluation_runs", {"id": evaluation_id})
    if not ev:
        raise HTTPException(status_code=404, detail="Evaluation run not found")
    await verify_project_access(ev["project_id"], user)
    return {"item": ev}


@router.get("/projects/{project_id}/experiments")
async def list_experiments(project: dict = Depends(verify_project_access)):
    items = await db.find_many("experiments", {"project_id": project["id"]}, sort_by="created_at", descending=True)
    return {"items": items}


@router.post("/projects/{project_id}/experiments", status_code=201)
async def create_experiment(body: CreateExperimentRequest, project: dict = Depends(verify_project_access)):
    exp = await create_experiment_record(
        project=project,
        name=body.name.strip(),
        description=body.description.strip(),
        dataset_id=body.dataset_id,
        candidate_configs=body.candidate_configs,
    )
    return {"item": exp}


@router.post("/experiments/{experiment_id}/run")
async def run_experiment_endpoint(experiment_id: str, user: dict = Depends(get_current_user)):
    exp = await db.find_one("experiments", {"id": experiment_id})
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    project = await verify_project_access(exp["project_id"], user)
    try:
        updated = await execute_experiment(experiment_id, project)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {"item": updated}


@router.get("/experiments/{experiment_id}")
async def get_experiment(experiment_id: str, user: dict = Depends(get_current_user)):
    exp = await db.find_one("experiments", {"id": experiment_id})
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    await verify_project_access(exp["project_id"], user)
    return {"item": exp}


@router.post("/experiments/{experiment_id}/select-winner")
async def select_experiment_winner(experiment_id: str, body: SelectWinnerRequest, user: dict = Depends(get_current_user)):
    exp = await db.find_one("experiments", {"id": experiment_id})
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    project = await verify_project_access(exp["project_id"], user)
    cand = next((c for c in exp["candidates"] if c["id"] == body.candidate_id), None)
    if not cand:
        raise HTTPException(status_code=404, detail="Candidate not found in experiment")

    validated = ValidatedPipelineProposal(**cand["config"]).model_dump()
    pipeline = await db.find_one("pipelines", {"project_id": project["id"]})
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
    versions = await db.find_many("pipeline_versions", {"project_id": project["id"]}, sort_by="version_number", descending=True)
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
            "label": f"v{next_num} · {cand['label']}",
            "lifecycle_state": "active",
            "config": validated,
            "stages": _build_stages(validated, docs_count, chunks_count, {}, {}),
            "metrics": cand.get("metrics"),
            "reasoning": f"Promoted from experiment '{exp['name']}' (candidate score {cand.get('score', 0)}).",
            "mode": exp.get("mode", "mock"),
            "created_at": utc_now_iso(),
        },
    )
    await db.update_one("pipelines", {"id": pipeline["id"]}, {"active_version_id": version["id"], "version_count": next_num, "updated_at": utc_now_iso()})
    await db.update_one("projects", {"id": project["id"]}, {"active_pipeline_version_id": version["id"], "pipeline_status": "READY", "updated_at": utc_now_iso()})
    await db.update_one("experiments", {"id": experiment_id}, {"winner_candidate_id": cand["id"]})
    return {"item": await db.find_one("experiments", {"id": experiment_id}), "pipeline_version": version}

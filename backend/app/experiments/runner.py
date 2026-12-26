from __future__ import annotations

import time
from typing import Any
from uuid import uuid4

from app.agents.orchestrator import AGENT_CATALOG, _make_decision, _record_agent_run
from app.config.settings import get_settings
from app.core.storage import db, utc_now_iso
from app.evaluation.engine import generate_evaluation_dataset, run_evaluation
from app.rag.engine import get_active_pipeline_config


def _score_candidate(metrics: dict[str, Any], constraints: dict[str, Any]) -> float:
    quality_target = constraints.get("quality_target", "high")
    max_latency = float(constraints.get("max_latency_ms", 1200))

    if quality_target == "maximum":
        w_recall, w_prec, w_faith, w_lat = 0.42, 0.25, 0.25, 0.08
    elif quality_target == "balanced":
        w_recall, w_prec, w_faith, w_lat = 0.30, 0.20, 0.25, 0.25
    else:
        w_recall, w_prec, w_faith, w_lat = 0.38, 0.22, 0.25, 0.15

    lat_score = max(0.0, min(1.0, 1.0 - (metrics["avg_latency_ms"] / max(100.0, max_latency * 2))))
    return round(
        w_recall * metrics["recall_at_k"]
        + w_prec * metrics["precision_at_k"]
        + w_faith * metrics["faithfulness"]
        + w_lat * lat_score,
        4,
    )


async def create_experiment_record(
    *,
    project: dict[str, Any],
    name: str,
    description: str = "",
    dataset_id: str | None = None,
    candidate_configs: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    settings = get_settings()
    base_cfg, _, _ = await get_active_pipeline_config(project)

    if not candidate_configs:
        # Auto-propose controlled variations around the active baseline
        candidate_configs = [
            {
                "label": "Baseline (current)",
                "config": dict(base_cfg),
            },
            {
                "label": "Dense only · top_k=3",
                "config": {**base_cfg, "retrieval_strategy": "dense", "top_k": 3, "reranking_enabled": False},
            },
            {
                "label": "Hybrid · top_k=7 + Rerank",
                "config": {**base_cfg, "retrieval_strategy": "hybrid", "top_k": 7, "reranking_enabled": True, "rerank_top_n": 5},
            },
            {
                "label": "Hybrid · top_k=5 · no rerank",
                "config": {**base_cfg, "retrieval_strategy": "hybrid", "top_k": 5, "reranking_enabled": False},
            },
        ]

    # Enforce budget limit
    candidate_configs = candidate_configs[: settings.MAX_EXPERIMENT_CANDIDATES]

    candidates = [
        {
            "id": str(uuid4()),
            "label": c.get("label", f"Candidate {i+1}"),
            "pipeline_version_id": None,
            "config": c["config"],
            "metrics": None,
            "status": "PENDING",
            "score": 0.0,
            "delta_recall_pp": None,
            "execution_ms": 0,
            "error": None,
        }
        for i, c in enumerate(candidate_configs)
    ]

    exp = await db.insert_one(
        "experiments",
        {
            "id": str(uuid4()),
            "project_id": project["id"],
            "name": name,
            "description": description or "Controlled retrieval and ranking configuration comparison",
            "dataset_id": dataset_id,
            "status": "DRAFT",
            "baseline_config": base_cfg,
            "candidates": candidates,
            "winner_candidate_id": None,
            "agent_recommendations": [],
            "mode": "mock" if settings.effective_mock_mode else "live",
            "created_at": utc_now_iso(),
            "completed_at": None,
        },
    )
    return exp


async def execute_experiment(experiment_id: str, project: dict[str, Any]) -> dict[str, Any]:
    exp = await db.find_one("experiments", {"id": experiment_id, "project_id": project["id"]})
    if not exp:
        raise ValueError("Experiment not found")

    settings = get_settings()
    mode = "mock" if settings.effective_mock_mode else "live"
    await db.update_one("experiments", {"id": experiment_id}, {"status": "RUNNING"})

    # Ensure dataset exists
    dataset_id = exp.get("dataset_id")
    if not dataset_id:
        datasets = await db.find_many("evaluation_datasets", {"project_id": project["id"]})
        if datasets:
            dataset_id = max(datasets, key=lambda dataset: int(dataset.get("version", 0)))["id"]
        else:
            ds = await generate_evaluation_dataset(project["id"])
            dataset_id = ds["id"]

    constraints = project.get("constraints") or {}
    updated_candidates: list[dict[str, Any]] = []
    baseline_recall: float | None = None

    for idx, cand in enumerate(exp["candidates"]):
        t0 = time.perf_counter()
        try:
            eval_res = await run_evaluation(
                project=project,
                dataset_id=dataset_id,
                config_override=cand["config"],
                persist=False,
            )
            metrics = eval_res["metrics"]
            score = _score_candidate(metrics, constraints)
            if idx == 0:
                baseline_recall = metrics["recall_at_k"]
            delta = round((metrics["recall_at_k"] - baseline_recall) * 100, 1) if baseline_recall is not None else 0.0
            updated_candidates.append(
                {
                    **cand,
                    "metrics": metrics,
                    "status": "COMPLETED",
                    "score": score,
                    "delta_recall_pp": delta,
                    "execution_ms": max(1, int((time.perf_counter() - t0) * 1000)),
                    "error": None,
                }
            )
        except Exception as exc:
            updated_candidates.append(
                {
                    **cand,
                    "status": "FAILED",
                    "execution_ms": max(1, int((time.perf_counter() - t0) * 1000)),
                    "error": str(exc)[:300],
                }
            )

    completed = [c for c in updated_candidates if c["status"] == "COMPLETED"]
    winner = max(completed, key=lambda c: c["score"]) if completed else None

    recs: list[str] = []
    if winner and winner.get("metrics"):
        wm = winner["metrics"]
        recs.append(
            f"Best constraint-weighted configuration: '{winner['label']}' (score {winner['score']}, Recall@{wm['k']} {round(wm['recall_at_k']*100, 1)}%, avg latency {wm['avg_latency_ms']} ms)."
        )
        if wm["recall_at_k"] < 0.7:
            recs.append("Recall is below 70%: evaluate smaller chunk sizes, structure-aware splitting, or expanding top_k.")
        if wm["avg_latency_ms"] > int(constraints.get("max_latency_ms", 1200)):
            recs.append("Average latency exceeded project budget: test disabling reranking or switching to llama-3.1-8b-instant.")
        if not recs[1:]:
            recs.append("Promote the winning candidate to a versioned pipeline configuration when ready for deployment.")

    final = await db.update_one(
        "experiments",
        {"id": experiment_id},
        {
            "dataset_id": dataset_id,
            "candidates": updated_candidates,
            "status": "COMPLETED" if completed else "FAILED",
            "winner_candidate_id": winner["id"] if winner else None,
            "agent_recommendations": recs,
            "completed_at": utc_now_iso(),
        },
    )

    if winner:
        dec = _make_decision(
            "optimization_agent",
            "optimization",
            f"Experiment winner: {winner['label']}",
            " ".join(recs),
            {"experiment_id": experiment_id, "winner_config": winner["config"], "score": winner["score"]},
            0.90,
        )
        await _record_agent_run(
            project_id=project["id"],
            job_id=None,
            agent_meta=AGENT_CATALOG[7],
            task=f"Run optimization experiment '{exp['name']}'",
            summary=dec["title"],
            decisions=[dec],
            logs=[f"Evaluated {len(completed)}/{len(updated_candidates)} candidates", f"Winner score: {winner['score']}"],
            mode=mode,
        )

    assert final is not None
    return final

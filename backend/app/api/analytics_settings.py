from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query

from app.config.settings import get_settings
from app.core.deps import get_current_user, get_user_workspace_ids, verify_project_access
from app.core.storage import db
from app.rag.providers import ProviderStatus

router = APIRouter(tags=["analytics", "settings"])


def _percentile(values: list[int], pct: float) -> int:
    if not values:
        return 0
    s = sorted(values)
    idx = min(len(s) - 1, max(0, int(round((pct / 100.0) * (len(s) - 1)))))
    return s[idx]


@router.get("/projects/{project_id}/analytics")
async def get_project_analytics(
    days: int = Query(default=14, ge=1, le=90),
    project: dict = Depends(verify_project_access),
):
    cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    logs = await db.find_many("query_logs", {"project_id": project["id"]}, sort_by="created_at", descending=True, limit=1000)
    filtered = [l for l in logs if (l.get("created_at") or "") >= cutoff]

    latencies = [int(l.get("latency_ms", 0)) for l in filtered if l.get("latency_ms") is not None]
    total_tokens = sum(int(l.get("tokens_used", 0)) for l in filtered)
    total_cost = round(sum(float(l.get("estimated_cost_usd", 0.0)) for l in filtered), 6)
    failed = sum(1 for l in filtered if l.get("status") == "FAILED")
    unanswered_logs = [l for l in filtered if l.get("status") == "UNANSWERED"]
    pos_fb = sum(1 for l in filtered if l.get("feedback") == "up")
    neg_fb = sum(1 for l in filtered if l.get("feedback") == "down")

    # Daily volume series
    by_day: dict[str, list[dict]] = defaultdict(list)
    for l in filtered:
        day = (l.get("created_at") or "")[:10]
        if day:
            by_day[day].append(l)

    volume_series = []
    for day in sorted(by_day.keys()):
        rows = by_day[day]
        lats = [int(r.get("latency_ms", 0)) for r in rows]
        volume_series.append(
            {
                "date": day,
                "queries": len(rows),
                "avg_latency_ms": int(round(sum(lats) / len(lats))) if lats else 0,
                "failed": sum(1 for r in rows if r.get("status") == "FAILED"),
            }
        )

    common_counter = Counter((l.get("query") or "").strip() for l in filtered if l.get("query"))
    common_queries = [{"query": q, "count": c} for q, c in common_counter.most_common(8)]

    deps = await db.find_many("deployments", {"project_id": project["id"]})
    deployment_usage = [
        {"name": d["name"], "slug": d["slug"], "queries": int(d.get("total_queries", 0)), "status": d["status"]}
        for d in deps
    ]

    s = get_settings()
    return {
        "total_queries": len(filtered),
        "unique_sessions": len({l.get("source", "playground") + ":" + (l.get("deployment_id") or "local") for l in filtered}),
        "failed_queries": failed,
        "unanswered_queries": len(unanswered_logs),
        "avg_latency_ms": int(round(sum(latencies) / len(latencies))) if latencies else 0,
        "p50_latency_ms": _percentile(latencies, 50),
        "p95_latency_ms": _percentile(latencies, 95),
        "total_tokens": total_tokens,
        "estimated_cost_usd": total_cost,
        "cost_basis": "Estimated from configured provider token pricing table (backend/app/config/settings.py).",
        "positive_feedback": pos_fb,
        "negative_feedback": neg_fb,
        "volume_series": volume_series,
        "common_queries": common_queries,
        "unanswered_list": [{"query": u["query"], "created_at": u["created_at"]} for u in unanswered_logs[:8]],
        "deployment_usage": deployment_usage,
        "mode": "mock" if s.effective_mock_mode else "live",
    }


@router.get("/projects/{project_id}/query-logs")
async def list_query_logs(
    status: str | None = Query(default=None),
    source: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=5, le=100),
    project: dict = Depends(verify_project_access),
):
    q: dict = {"project_id": project["id"]}
    if status and status != "ALL":
        q["status"] = status.upper()
    if source and source != "ALL":
        q["source"] = source.lower()
    total = await db.count("query_logs", q)
    items = await db.find_many(
        "query_logs",
        q,
        sort_by="created_at",
        descending=True,
        limit=page_size,
        skip=(page - 1) * page_size,
    )
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@router.get("/query-logs/{query_id}")
async def get_query_log(query_id: str, user: dict = Depends(get_current_user)):
    log = await db.find_one("query_logs", {"id": query_id})
    if not log:
        raise HTTPException(status_code=404, detail="Query log not found")
    await verify_project_access(log["project_id"], user)
    return {"item": log}


@router.get("/settings/providers")
async def get_provider_settings(user: dict = Depends(get_current_user)):
    s = get_settings()
    return {
        "mode": "mock" if s.effective_mock_mode else "live",
        "storage_mode": db.storage_mode,
        "providers": ProviderStatus.detailed(db.storage_mode),
        "available_llm_models": [
            {"id": m["id"], "label": m["label"], "provider": m["provider"], "recommended": m.get("recommended", False)}
            for m in s.LLM_MODELS
        ],
        "available_embedding_models": [
            {"id": m["id"], "label": m["label"], "provider": m["provider"], "dimensions": m["dimensions"]}
            for m in s.EMBEDDING_MODELS
        ],
    }


@router.get("/settings/usage")
async def get_usage_settings(user: dict = Depends(get_current_user)):
    ws_ids = await get_user_workspace_ids(user["id"])
    projects = []
    for wid in ws_ids:
        projects.extend(await db.find_many("projects", {"workspace_id": wid}))
    total_queries = 0
    total_tokens = 0
    total_cost = 0.0
    total_docs = 0
    total_chunks = 0
    for p in projects:
        total_docs += await db.count("documents", {"project_id": p["id"]})
        total_chunks += await db.count("chunks", {"project_id": p["id"], "is_active": True})
        logs = await db.find_many("query_logs", {"project_id": p["id"]})
        total_queries += len(logs)
        total_tokens += sum(int(l.get("tokens_used", 0)) for l in logs)
        total_cost += sum(float(l.get("estimated_cost_usd", 0.0)) for l in logs)

    return {
        "projects": len(projects),
        "documents": total_docs,
        "chunks": total_chunks,
        "queries": total_queries,
        "tokens": total_tokens,
        "estimated_cost_usd": round(total_cost, 6),
    }

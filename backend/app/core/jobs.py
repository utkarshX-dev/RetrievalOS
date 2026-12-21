from __future__ import annotations

import asyncio
from collections import defaultdict
from typing import Any, Awaitable, Callable
from uuid import uuid4

from app.core.storage import db, utc_now_iso


class JobManager:
    """
    Async background job coordinator with SSE subscriber queues.
    Uses in-process asyncio tasks when REDIS_URL is not configured.
    """

    def __init__(self) -> None:
        self._subscribers: dict[str, list[asyncio.Queue[dict[str, Any]]]] = defaultdict(list)
        self._tasks: dict[str, asyncio.Task[Any]] = {}

    async def create_job(
        self,
        project_id: str,
        job_type: str,
        initial_stage: str = "QUEUED",
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        job = {
            "id": str(uuid4()),
            "project_id": project_id,
            "job_type": job_type,
            "status": "QUEUED",
            "progress": 0,
            "current_stage": initial_stage,
            "metadata": metadata or {},
            "error": None,
            "retry_count": 0,
            "created_at": utc_now_iso(),
            "started_at": None,
            "completed_at": None,
        }
        return await db.insert_one("jobs", job)

    async def update_job(
        self,
        job_id: str,
        *,
        status: str | None = None,
        progress: int | None = None,
        current_stage: str | None = None,
        error: str | None = None,
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        updates: dict[str, Any] = {}
        if status is not None:
            updates["status"] = status
            if status == "RUNNING":
                updates["started_at"] = utc_now_iso()
            elif status in ("COMPLETED", "FAILED"):
                updates["completed_at"] = utc_now_iso()
        if progress is not None:
            updates["progress"] = progress
        if current_stage is not None:
            updates["current_stage"] = current_stage
        if error is not None:
            updates["error"] = error
        if metadata is not None:
            existing = await db.find_one("jobs", {"id": job_id})
            merged = dict((existing or {}).get("metadata", {}))
            merged.update(metadata)
            updates["metadata"] = merged

        updated = await db.update_one("jobs", {"id": job_id}, updates)
        if updated:
            await self.publish(job_id, updated)
        return updated

    async def publish(self, job_id: str, event: dict[str, Any]) -> None:
        for queue in list(self._subscribers.get(job_id, [])):
            await queue.put(event)

    def subscribe(self, job_id: str) -> asyncio.Queue[dict[str, Any]]:
        q: asyncio.Queue[dict[str, Any]] = asyncio.Queue()
        self._subscribers[job_id].append(q)
        return q

    def unsubscribe(self, job_id: str, queue: asyncio.Queue[dict[str, Any]]) -> None:
        subs = self._subscribers.get(job_id)
        if subs and queue in subs:
            subs.remove(queue)

    def spawn(self, job_id: str, coro_fn: Callable[[], Awaitable[Any]]) -> None:
        async def _runner() -> None:
            try:
                await self.update_job(job_id, status="RUNNING", progress=5, current_stage="STARTED")
                await coro_fn()
            except Exception as exc:
                await self.update_job(
                    job_id,
                    status="FAILED",
                    current_stage="FAILED",
                    error=str(exc)[:500],
                )
            finally:
                self._tasks.pop(job_id, None)

        self._tasks[job_id] = asyncio.create_task(_runner())


job_manager = JobManager()

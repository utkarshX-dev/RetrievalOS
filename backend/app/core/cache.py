from __future__ import annotations

import hashlib
import json
import logging
from typing import Any

import httpx

from app.config.settings import get_settings

logger = logging.getLogger("retriveos.cache")


class UpstashRedisCache:
    """
    Lightweight async Upstash Redis REST client using httpx.
    Requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in backend/.env.
    Gracefully becomes a no-op when not configured so local dev stays unblocked.
    """

    def __init__(self) -> None:
        self._timeout = httpx.Timeout(4.0, connect=2.0)

    @property
    def is_configured(self) -> bool:
        s = get_settings()
        return bool(s.UPSTASH_REDIS_REST_URL.strip() and s.UPSTASH_REDIS_REST_TOKEN.strip())

    def _endpoint(self) -> tuple[str, dict[str, str]]:
        s = get_settings()
        url = s.UPSTASH_REDIS_REST_URL.strip().rstrip("/")
        headers = {
            "Authorization": f"Bearer {s.UPSTASH_REDIS_REST_TOKEN.strip()}",
            "Content-Type": "application/json",
        }
        return url, headers

    async def command(self, *args: str | int) -> Any:
        if not self.is_configured:
            return None
        url, headers = self._endpoint()
        try:
            async with httpx.AsyncClient(timeout=self._timeout) as client:
                resp = await client.post(url, headers=headers, json=list(args))
                if resp.status_code != 200:
                    logger.warning("Upstash Redis command failed (%s)", resp.status_code)
                    return None
                return resp.json().get("result")
        except Exception as exc:
            logger.warning("Upstash Redis error: %s", exc)
            return None

    async def ping(self) -> bool:
        res = await self.command("PING")
        return str(res).upper() == "PONG"

    async def get(self, key: str) -> str | None:
        res = await self.command("GET", key)
        return str(res) if res is not None else None

    async def set(self, key: str, value: str, ex_seconds: int | None = None) -> bool:
        if ex_seconds and ex_seconds > 0:
            res = await self.command("SET", key, value, "EX", int(ex_seconds))
        else:
            res = await self.command("SET", key, value)
        return str(res).upper() == "OK"

    async def delete(self, key: str) -> int:
        res = await self.command("DEL", key)
        return int(res) if isinstance(res, int) else 0

    async def get_json(self, key: str) -> dict[str, Any] | None:
        raw = await self.get(key)
        if not raw:
            return None
        try:
            parsed = json.loads(raw)
            return parsed if isinstance(parsed, dict) else None
        except Exception:
            return None

    async def set_json(self, key: str, value: dict[str, Any], ttl_seconds: int = 300) -> bool:
        payload = json.dumps(value, ensure_ascii=False)
        return await self.set(key, payload, ex_seconds=ttl_seconds)

    async def get_project_epoch(self, project_id: str) -> str:
        val = await self.get(f"ro:epoch:{project_id}")
        return val or "0"

    async def bump_project_epoch(self, project_id: str) -> None:
        """O(1) invalidation for all cached RAG queries belonging to a project."""
        if not self.is_configured:
            return
        await self.command("INCR", f"ro:epoch:{project_id}")

    def build_query_cache_key(
        self,
        *,
        project_id: str,
        epoch: str,
        pipeline_version_id: str,
        query: str,
        config_signature: str = "",
    ) -> str:
        norm = " ".join(query.strip().lower().split())
        digest = hashlib.sha256(f"{pipeline_version_id}|{config_signature}|{norm}".encode("utf-8")).hexdigest()[:24]
        return f"ro:qcache:{project_id}:v{epoch}:{digest}"


cache = UpstashRedisCache()

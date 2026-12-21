from __future__ import annotations

from typing import Any

from fastapi import Depends, Header, HTTPException, Request

from app.core.security import decode_token, hash_token, rate_limiter
from app.core.storage import db, utc_now_iso


def _extract_token(request: Request, authorization: str | None) -> str | None:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization.split(" ", 1)[1].strip()
    cookie_token = request.cookies.get("retriveos_access")
    if cookie_token:
        return cookie_token
    return None


async def get_current_user(
    request: Request,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    token = _extract_token(request, authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")
    payload = decode_token(token, expected_type="access")
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token subject")
    user = await db.find_one("users", {"id": user_id})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def get_user_workspace_ids(user_id: str) -> list[str]:
    memberships = await db.find_many("workspace_members", {"user_id": user_id})
    return [m["workspace_id"] for m in memberships]


async def verify_workspace_access(
    workspace_id: str,
    user: dict[str, Any],
) -> dict[str, Any]:
    membership = await db.find_one(
        "workspace_members",
        {"workspace_id": workspace_id, "user_id": user["id"]},
    )
    if not membership:
        raise HTTPException(status_code=403, detail="Access denied to workspace")
    ws = await db.find_one("workspaces", {"id": workspace_id})
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return ws


async def verify_project_access(
    project_id: str,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    project = await db.find_one("projects", {"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    membership = await db.find_one(
        "workspace_members",
        {"workspace_id": project["workspace_id"], "user_id": user["id"]},
    )
    if not membership:
        raise HTTPException(status_code=403, detail="Access denied to project")
    return project


async def get_api_key_auth(
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
    authorization: str | None = Header(default=None),
) -> tuple[dict[str, Any], dict[str, Any]]:
    raw_key = x_api_key
    if not raw_key and authorization and authorization.lower().startswith("bearer "):
        raw_key = authorization.split(" ", 1)[1].strip()
    if not raw_key:
        raise HTTPException(status_code=401, detail="API key required via X-API-Key or Bearer token")

    key_hash = hash_token(raw_key)
    key_rec = await db.find_one("api_keys", {"key_hash": key_hash})
    if not key_rec or key_rec.get("revoked"):
        raise HTTPException(status_code=401, detail="Invalid or revoked API key")

    rate_limiter.check(f"apikey:{key_rec['id']}", int(key_rec.get("rate_limit_per_min", 60)))

    project = await db.find_one("projects", {"id": key_rec["project_id"]})
    if not project:
        raise HTTPException(status_code=404, detail="Project associated with API key not found")

    await db.update_one(
        "api_keys",
        {"id": key_rec["id"]},
        {
            "last_used_at": utc_now_iso(),
            "request_count": int(key_rec.get("request_count", 0)) + 1,
        },
    )
    return key_rec, project

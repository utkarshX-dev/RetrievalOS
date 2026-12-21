from __future__ import annotations

import asyncio
import json
import re
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.config.settings import get_settings
from app.core.deps import get_api_key_auth, get_current_user, verify_project_access
from app.core.security import generate_api_key, hash_password, rate_limiter, verify_password
from app.core.storage import db, utc_now_iso
from app.rag.engine import execute_rag_query, get_active_pipeline_config
from app.rag.providers import llm_adapter

router = APIRouter(tags=["playground", "deployments", "api-keys"])


class PlaygroundQueryRequest(BaseModel):
    query: str = Field(min_length=1, max_length=4000)
    conversation_id: str | None = None
    stream: bool = False


class FeedbackRequest(BaseModel):
    rating: Literal["up", "down"]
    comment: str = Field(default="", max_length=500)


class DeploymentCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    slug: str | None = Field(default=None, max_length=60)
    pipeline_version_id: str | None = None
    access_mode: Literal["private", "shareable", "password", "public"] = "testing" if False else "shareable"
    password: str | None = Field(default=None, min_length=4, max_length=100)
    welcome_message: str = Field(default="Ask any question about the indexed knowledge base.", max_length=400)
    rate_limit_per_min: int = Field(default=30, ge=1, le=600)


class DeploymentUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    access_mode: Literal["private", "shareable", "password", "public"] | None = None
    password: str | None = Field(default=None, min_length=4, max_length=100)
    welcome_message: str | None = Field(default=None, max_length=400)
    rate_limit_per_min: int | None = Field(default=None, ge=1, le=600)
    pipeline_version_id: str | None = None


class PublicQueryRequest(BaseModel):
    query: str = Field(min_length=1, max_length=4000)
    password: str | None = None
    conversation_id: str | None = None


class ApiKeyCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    rate_limit_per_min: int = Field(default=60, ge=1, le=1000)


class ExternalQueryRequest(BaseModel):
    query: str = Field(min_length=1, max_length=4000)
    conversation_id: str | None = None


def _public_deployment(dep: dict) -> dict:
    s = get_settings()
    app_url = s.APP_BASE_URL.rstrip("/")
    api_url = s.API_BASE_URL.rstrip("/")
    return {
        "id": dep["id"],
        "project_id": dep["project_id"],
        "name": dep["name"],
        "slug": dep["slug"],
        "chatbot_url": f"{app_url}/chat/{dep['slug']}",
        "api_endpoint": f"{api_url}/v1/query",
        "pipeline_version_id": dep["pipeline_version_id"],
        "pipeline_label": dep.get("pipeline_label", "Active"),
        "status": dep["status"],
        "access_mode": dep["access_mode"],
        "welcome_message": dep.get("welcome_message", ""),
        "rate_limit_per_min": dep.get("rate_limit_per_min", 30),
        "total_queries": dep.get("total_queries", 0),
        "history": dep.get("history", []),
        "created_at": dep["created_at"],
        "updated_at": dep["updated_at"],
    }


def _slugify(val: str) -> str:
    clean = re.sub(r"[^a-z0-9]+", "-", val.lower()).strip("-")
    return clean[:48] or f"chat-{uuid4().hex[:6]}"


# ── Playground ────────────────────────────────────────────────────────────────

@router.post("/projects/{project_id}/query")
async def playground_query(body: PlaygroundQueryRequest, project: dict = Depends(verify_project_access)):
    conv_id = body.conversation_id
    if conv_id:
        conv = await db.find_one("conversations", {"id": conv_id, "project_id": project["id"]})
        if not conv:
            conv_id = None
    if not conv_id:
        now = utc_now_iso()
        conv = await db.insert_one(
            "conversations",
            {
                "id": str(uuid4()),
                "project_id": project["id"],
                "title": body.query[:60],
                "messages": [],
                "created_at": now,
                "updated_at": now,
            },
        )
        conv_id = conv["id"]

    trace = await execute_rag_query(project=project, query=body.query, source="playground", log_query=True)

    user_msg = {"id": str(uuid4()), "role": "user", "content": body.query, "created_at": utc_now_iso()}
    asst_msg = {
        "id": trace["query_id"],
        "role": "assistant",
        "content": trace["answer"],
        "citations": trace["citations"],
        "trace": trace,
        "feedback": None,
        "created_at": utc_now_iso(),
    }
    conv_now = await db.find_one("conversations", {"id": conv_id})
    messages = list((conv_now or {}).get("messages", [])) + [user_msg, asst_msg]
    await db.update_one("conversations", {"id": conv_id}, {"messages": messages, "updated_at": utc_now_iso()})

    if body.stream:
        async def sse_gen():
            yield f"event: meta\ndata: {json.dumps({'conversation_id': conv_id, 'query_id': trace['query_id']})}\n\n"
            async for token in llm_adapter.stream_text(trace["answer"]):
                yield f"event: token\ndata: {json.dumps({'text': token})}\n\n"
                await asyncio.sleep(0.015)
            yield f"event: done\ndata: {json.dumps({'trace': trace, 'conversation_id': conv_id})}\n\n"

        return StreamingResponse(sse_gen(), media_type="text/event-stream")

    return {"conversation_id": conv_id, "message": asst_msg, "trace": trace}


@router.get("/projects/{project_id}/conversations")
async def list_conversations(project: dict = Depends(verify_project_access)):
    items = await db.find_many("conversations", {"project_id": project["id"]}, sort_by="updated_at", descending=True, limit=30)
    return {"items": items}


@router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str, user: dict = Depends(get_current_user)):
    conv = await db.find_one("conversations", {"id": conversation_id})
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await verify_project_access(conv["project_id"], user)
    return {"item": conv}


@router.post("/query-logs/{query_id}/feedback")
async def submit_feedback(query_id: str, body: FeedbackRequest, user: dict = Depends(get_current_user)):
    log = await db.find_one("query_logs", {"id": query_id})
    if not log:
        raise HTTPException(status_code=404, detail="Query log not found")
    await verify_project_access(log["project_id"], user)
    await db.update_one("query_logs", {"id": query_id}, {"feedback": body.rating})
    await db.insert_one(
        "feedback_records",
        {
            "id": str(uuid4()),
            "project_id": log["project_id"],
            "query_id": query_id,
            "rating": body.rating,
            "comment": body.comment,
            "user_id": user["id"],
            "created_at": utc_now_iso(),
        },
    )
    return {"status": "ok", "rating": body.rating}


# ── Deployments ───────────────────────────────────────────────────────────────

@router.get("/projects/{project_id}/deployments")
async def list_deployments(project: dict = Depends(verify_project_access)):
    deps = await db.find_many("deployments", {"project_id": project["id"]}, sort_by="created_at", descending=True)
    return {"items": [_public_deployment(d) for d in deps]}


@router.post("/projects/{project_id}/deployments", status_code=201)
async def create_deployment(body: DeploymentCreateRequest, project: dict = Depends(verify_project_access)):
    _, default_vid, default_label = await get_active_pipeline_config(project)
    vid = body.pipeline_version_id or default_vid
    vlabel = default_label
    if body.pipeline_version_id:
        pv = await db.find_one("pipeline_versions", {"id": body.pipeline_version_id, "project_id": project["id"]})
        if not pv:
            raise HTTPException(status_code=404, detail="Pipeline version not found")
        vlabel = pv.get("label", vlabel)

    base_slug = _slugify(body.slug or body.name)
    slug = base_slug
    existing = await db.find_one("deployments", {"slug": slug})
    if existing:
        slug = f"{base_slug}-{uuid4().hex[:5]}"

    if body.access_mode == "password" and not body.password:
        raise HTTPException(status_code=400, detail="Password is required for password-protected deployments.")

    now = utc_now_iso()
    dep = await db.insert_one(
        "deployments",
        {
            "id": str(uuid4()),
            "project_id": project["id"],
            "name": body.name.strip(),
            "slug": slug,
            "pipeline_version_id": vid,
            "pipeline_label": vlabel,
            "status": "TESTING",
            "access_mode": body.access_mode,
            "password_hash": hash_password(body.password) if body.password else None,
            "welcome_message": body.welcome_message,
            "rate_limit_per_min": body.rate_limit_per_min,
            "total_queries": 0,
            "history": [{"action": "CREATED", "pipeline_version_id": vid, "at": now, "note": "Initial testing deployment created"}],
            "created_at": now,
            "updated_at": now,
        },
    )
    return {"item": _public_deployment(dep)}


@router.patch("/deployments/{deployment_id}")
async def update_deployment(deployment_id: str, body: DeploymentUpdateRequest, user: dict = Depends(get_current_user)):
    dep = await db.find_one("deployments", {"id": deployment_id})
    if not dep:
        raise HTTPException(status_code=404, detail="Deployment not found")
    project = await verify_project_access(dep["project_id"], user)

    updates: dict = {"updated_at": utc_now_iso()}
    history = list(dep.get("history", []))
    if body.name is not None:
        updates["name"] = body.name.strip()
    if body.access_mode is not None:
        updates["access_mode"] = body.access_mode
    if body.password is not None:
        updates["password_hash"] = hash_password(body.password)
    if body.welcome_message is not None:
        updates["welcome_message"] = body.welcome_message
    if body.rate_limit_per_min is not None:
        updates["rate_limit_per_min"] = body.rate_limit_per_min
    if body.pipeline_version_id is not None:
        pv = await db.find_one("pipeline_versions", {"id": body.pipeline_version_id, "project_id": project["id"]})
        if not pv:
            raise HTTPException(status_code=404, detail="Pipeline version not found")
        updates["pipeline_version_id"] = pv["id"]
        updates["pipeline_label"] = pv.get("label", "Selected")
        history.append({"action": "VERSION_SWITCH", "pipeline_version_id": pv["id"], "at": utc_now_iso(), "note": f"Switched to {updates['pipeline_label']}"})
        updates["history"] = history

    updated = await db.update_one("deployments", {"id": deployment_id}, updates)
    assert updated is not None
    return {"item": _public_deployment(updated)}


async def _transition_deployment(deployment_id: str, user: dict, status: str, note: str) -> dict:
    dep = await db.find_one("deployments", {"id": deployment_id})
    if not dep:
        raise HTTPException(status_code=404, detail="Deployment not found")
    await verify_project_access(dep["project_id"], user)
    history = list(dep.get("history", []))
    history.append({"action": status, "pipeline_version_id": dep["pipeline_version_id"], "at": utc_now_iso(), "note": note})
    updated = await db.update_one("deployments", {"id": deployment_id}, {"status": status, "history": history, "updated_at": utc_now_iso()})
    assert updated is not None
    return {"item": _public_deployment(updated)}


@router.post("/deployments/{deployment_id}/publish")
async def publish_deployment(deployment_id: str, user: dict = Depends(get_current_user)):
    return await _transition_deployment(deployment_id, user, "PUBLISHED", "Published live chatbot endpoint")


@router.post("/deployments/{deployment_id}/pause")
async def pause_deployment(deployment_id: str, user: dict = Depends(get_current_user)):
    return await _transition_deployment(deployment_id, user, "PAUSED", "Deployment paused")


@router.post("/deployments/{deployment_id}/resume")
async def resume_deployment(deployment_id: str, user: dict = Depends(get_current_user)):
    return await _transition_deployment(deployment_id, user, "PUBLISHED", "Deployment resumed")


@router.post("/deployments/{deployment_id}/revoke")
async def revoke_deployment(deployment_id: str, user: dict = Depends(get_current_user)):
    return await _transition_deployment(deployment_id, user, "REVOKED", "Deployment revoked")


# ── Public Hosted Chatbot ─────────────────────────────────────────────────────

@router.get("/public/deployments/{slug}")
async def get_public_deployment(slug: str):
    dep = await db.find_one("deployments", {"slug": slug})
    if not dep or dep["status"] in ("REVOKED", "DRAFT"):
        raise HTTPException(status_code=404, detail="Deployment not found or unavailable.")
    if dep["status"] == "PAUSED":
        raise HTTPException(status_code=503, detail="This chatbot deployment is currently paused.")
    return {
        "name": dep["name"],
        "slug": dep["slug"],
        "status": dep["status"],
        "access_mode": dep["access_mode"],
        "requires_password": dep["access_mode"] == "password",
        "welcome_message": dep.get("welcome_message", "Ask a question about the knowledge base."),
        "mode": "mock" if get_settings().effective_mock_mode else "live",
    }


@router.post("/public/deployments/{slug}/query")
async def query_public_deployment(slug: str, body: PublicQueryRequest):
    dep = await db.find_one("deployments", {"slug": slug})
    if not dep or dep["status"] not in ("PUBLISHED", "TESTING"):
        raise HTTPException(status_code=404, detail="Chatbot deployment is not active.")
    if dep["access_mode"] == "private":
        raise HTTPException(status_code=403, detail="This deployment is restricted to private testing.")
    if dep["access_mode"] == "password":
        if not body.password or not verify_password(body.password, dep.get("password_hash") or ""):
            raise HTTPException(status_code=401, detail="Valid deployment password is required.")

    rate_limiter.check(f"deploy:{dep['id']}", int(dep.get("rate_limit_per_min", 30)))

    project = await db.find_one("projects", {"id": dep["project_id"]})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    trace = await execute_rag_query(
        project=project,
        query=body.query,
        pipeline_version_id=dep["pipeline_version_id"],
        pipeline_label=dep.get("pipeline_label"),
        source="hosted_chat",
        deployment_id=dep["id"],
        log_query=True,
    )
    return {
        "answer": trace["answer"],
        "citations": trace["citations"],
        "latency_ms": trace["latency_ms"],
        "grounded": trace["grounded"],
        "mode": trace["mode"],
    }


# ── API Keys ──────────────────────────────────────────────────────────────────

@router.get("/projects/{project_id}/api-keys")
async def list_api_keys(project: dict = Depends(verify_project_access)):
    items = await db.find_many("api_keys", {"project_id": project["id"]}, sort_by="created_at", descending=True)
    safe = [
        {
            "id": k["id"],
            "project_id": k["project_id"],
            "name": k["name"],
            "prefix": k["prefix"],
            "rate_limit_per_min": k.get("rate_limit_per_min", 60),
            "request_count": k.get("request_count", 0),
            "last_used_at": k.get("last_used_at"),
            "revoked": bool(k.get("revoked", False)),
            "created_at": k["created_at"],
        }
        for k in items
    ]
    return {"items": safe}


@router.post("/projects/{project_id}/api-keys", status_code=201)
async def create_api_key(body: ApiKeyCreateRequest, project: dict = Depends(verify_project_access)):
    full_key, prefix, key_hash = generate_api_key()
    rec = await db.insert_one(
        "api_keys",
        {
            "id": str(uuid4()),
            "project_id": project["id"],
            "name": body.name.strip(),
            "prefix": prefix,
            "key_hash": key_hash,
            "rate_limit_per_min": body.rate_limit_per_min,
            "request_count": 0,
            "last_used_at": None,
            "revoked": False,
            "created_at": utc_now_iso(),
        },
    )
    return {
        "item": {
            "id": rec["id"],
            "project_id": rec["project_id"],
            "name": rec["name"],
            "prefix": rec["prefix"],
            "rate_limit_per_min": rec["rate_limit_per_min"],
            "request_count": 0,
            "last_used_at": None,
            "revoked": False,
            "created_at": rec["created_at"],
        },
        "secret_key": full_key,
        "notice": "Save this key now. For security, it will never be displayed again.",
    }


@router.delete("/api-keys/{key_id}")
async def revoke_api_key(key_id: str, user: dict = Depends(get_current_user)):
    rec = await db.find_one("api_keys", {"id": key_id})
    if not rec:
        raise HTTPException(status_code=404, detail="API key not found")
    await verify_project_access(rec["project_id"], user)
    await db.update_one("api_keys", {"id": key_id}, {"revoked": True})
    return {"status": "revoked", "id": key_id}


# External API route registered separately at root /v1/query in main.py
external_router = APIRouter(tags=["external-api"])


@external_router.post("/v1/query")
async def external_v1_query(
    body: ExternalQueryRequest,
    auth: tuple[dict, dict] = Depends(get_api_key_auth),
):
    _, project = auth
    trace = await execute_rag_query(
        project=project,
        query=body.query,
        source="api",
        log_query=True,
    )
    return {
        "query_id": trace["query_id"],
        "answer": trace["answer"],
        "citations": trace["citations"],
        "pipeline_version": trace["pipeline_label"],
        "latency_ms": trace["latency_ms"],
        "tokens": {
            "prompt": trace["prompt_tokens"],
            "completion": trace["completion_tokens"],
            "total": trace["total_tokens"],
        },
        "grounded": trace["grounded"],
        "mode": trace["mode"],
    }

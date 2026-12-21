from __future__ import annotations

import re
import secrets
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field

from app.config.settings import get_settings
from app.core.deps import get_current_user, verify_workspace_access
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.core.storage import db, utc_now_iso

router = APIRouter(tags=["auth", "workspaces"])


def _slugify(name: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s[:40] or "workspace"


def _public_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user.get("role", "member"),
        "default_workspace_id": user.get("default_workspace_id"),
        "created_at": user["created_at"],
    }


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    s = get_settings()
    response.set_cookie(
        key="retriveos_access",
        value=access_token,
        httponly=True,
        secure=s.COOKIE_SECURE,
        samesite=s.COOKIE_SAMESITE,
        max_age=s.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    response.set_cookie(
        key="retriveos_refresh",
        value=refresh_token,
        httponly=True,
        secure=s.COOKIE_SECURE,
        samesite=s.COOKIE_SAMESITE,
        max_age=s.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        path="/api/v1/auth",
    )


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie("retriveos_access", path="/")
    response.delete_cookie("retriveos_refresh", path="/api/v1/auth")


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=10)
    new_password: str = Field(min_length=8, max_length=128)


class WorkspaceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)


class WorkspaceUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=80)


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=80)


async def _user_workspaces(user_id: str) -> list[dict]:
    memberships = await db.find_many("workspace_members", {"user_id": user_id})
    ws_ids = [m["workspace_id"] for m in memberships]
    items = []
    for wid in ws_ids:
        ws = await db.find_one("workspaces", {"id": wid})
        if ws:
            items.append(ws)
    return items


@router.post("/auth/signup", status_code=201)
async def signup(body: SignupRequest, response: Response):
    email = body.email.lower().strip()
    existing = await db.find_one("users", {"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    now = utc_now_iso()
    user_id = str(uuid4())
    ws_id = str(uuid4())
    ws_name = f"{body.name.split()[0]}'s Workspace"

    user = await db.insert_one(
        "users",
        {
            "id": user_id,
            "email": email,
            "name": body.name.strip(),
            "password_hash": hash_password(body.password),
            "role": "owner",
            "default_workspace_id": ws_id,
            "created_at": now,
        },
    )
    workspace = await db.insert_one(
        "workspaces",
        {
            "id": ws_id,
            "name": ws_name,
            "slug": f"{_slugify(ws_name)}-{ws_id[:6]}",
            "owner_id": user_id,
            "created_at": now,
        },
    )
    await db.insert_one(
        "workspace_members",
        {
            "id": str(uuid4()),
            "workspace_id": ws_id,
            "user_id": user_id,
            "role": "owner",
            "created_at": now,
        },
    )

    access_token = create_access_token(user_id, email)
    refresh_token, refresh_hash = create_refresh_token(user_id)
    await db.insert_one(
        "refresh_tokens",
        {
            "id": str(uuid4()),
            "user_id": user_id,
            "token_hash": refresh_hash,
            "revoked": False,
            "created_at": now,
        },
    )
    _set_auth_cookies(response, access_token, refresh_token)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": _public_user(user),
        "workspaces": [workspace],
    }


@router.post("/auth/login")
async def login(body: LoginRequest, response: Response):
    email = body.email.lower().strip()
    user = await db.find_one("users", {"email": email})
    if not user or not verify_password(body.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    access_token = create_access_token(user["id"], user["email"])
    refresh_token, refresh_hash = create_refresh_token(user["id"])
    await db.insert_one(
        "refresh_tokens",
        {
            "id": str(uuid4()),
            "user_id": user["id"],
            "token_hash": refresh_hash,
            "revoked": False,
            "created_at": utc_now_iso(),
        },
    )
    _set_auth_cookies(response, access_token, refresh_token)
    workspaces = await _user_workspaces(user["id"])
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": _public_user(user),
        "workspaces": workspaces,
    }


@router.post("/auth/logout")
async def logout(request: Request, response: Response):
    refresh_token = request.cookies.get("retriveos_refresh")
    if refresh_token:
        await db.update_one("refresh_tokens", {"token_hash": hash_token(refresh_token)}, {"revoked": True})
    _clear_auth_cookies(response)
    return {"status": "ok"}


@router.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    refresh_token = request.cookies.get("retriveos_refresh")
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Refresh token missing")
    payload = decode_token(refresh_token, expected_type="refresh")
    rec = await db.find_one("refresh_tokens", {"token_hash": hash_token(refresh_token)})
    if not rec or rec.get("revoked"):
        raise HTTPException(status_code=401, detail="Refresh token revoked")

    user = await db.find_one("users", {"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    # Rotate refresh token
    await db.update_one("refresh_tokens", {"id": rec["id"]}, {"revoked": True})
    new_access = create_access_token(user["id"], user["email"])
    new_refresh, new_hash = create_refresh_token(user["id"])
    await db.insert_one(
        "refresh_tokens",
        {
            "id": str(uuid4()),
            "user_id": user["id"],
            "token_hash": new_hash,
            "revoked": False,
            "created_at": utc_now_iso(),
        },
    )
    _set_auth_cookies(response, new_access, new_refresh)
    return {"access_token": new_access, "token_type": "bearer"}


@router.post("/auth/forgot-password")
async def forgot_password(body: ForgotPasswordRequest):
    email = body.email.lower().strip()
    user = await db.find_one("users", {"email": email})
    s = get_settings()
    resp: dict = {
        "status": "ok",
        "message": "If an account exists for that email, a password reset instruction has been generated.",
    }
    if user:
        raw_token = secrets.token_urlsafe(32)
        await db.insert_one(
            "password_resets",
            {
                "id": str(uuid4()),
                "user_id": user["id"],
                "token_hash": hash_token(raw_token),
                "used": False,
                "expires_at": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
                "created_at": utc_now_iso(),
            },
        )
        # In development mock mode only (no SMTP configured), expose reset token explicitly
        if s.ENVIRONMENT == "development":
            resp["dev_reset_token"] = raw_token
            resp["notice"] = "Development mode: no email server configured; use dev_reset_token to test reset."
    return resp


@router.post("/auth/reset-password")
async def reset_password(body: ResetPasswordRequest):
    rec = await db.find_one("password_resets", {"token_hash": hash_token(body.token), "used": False})
    if not rec:
        raise HTTPException(status_code=400, detail="Invalid or already-used reset token.")
    if rec["expires_at"] < utc_now_iso():
        raise HTTPException(status_code=400, detail="Reset token has expired.")

    await db.update_one("users", {"id": rec["user_id"]}, {"password_hash": hash_password(body.new_password)})
    await db.update_one("password_resets", {"id": rec["id"]}, {"used": True})
    await db.update_many("refresh_tokens", {"user_id": rec["user_id"]}, {"revoked": True})
    return {"status": "ok", "message": "Password updated successfully. You may now log in."}


@router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    workspaces = await _user_workspaces(user["id"])
    return {"user": _public_user(user), "workspaces": workspaces}


@router.patch("/auth/me")
async def update_me(body: ProfileUpdate, user: dict = Depends(get_current_user)):
    updated = await db.update_one("users", {"id": user["id"]}, {"name": body.name.strip()})
    assert updated is not None
    return {"user": _public_user(updated)}


@router.get("/workspaces")
async def list_workspaces(user: dict = Depends(get_current_user)):
    return {"items": await _user_workspaces(user["id"])}


@router.post("/workspaces", status_code=201)
async def create_workspace(body: WorkspaceCreate, user: dict = Depends(get_current_user)):
    wid = str(uuid4())
    now = utc_now_iso()
    ws = await db.insert_one(
        "workspaces",
        {
            "id": wid,
            "name": body.name.strip(),
            "slug": f"{_slugify(body.name)}-{wid[:6]}",
            "owner_id": user["id"],
            "created_at": now,
        },
    )
    await db.insert_one(
        "workspace_members",
        {"id": str(uuid4()), "workspace_id": wid, "user_id": user["id"], "role": "owner", "created_at": now},
    )
    return {"item": ws}


@router.get("/workspaces/{workspace_id}")
async def get_workspace(workspace_id: str, user: dict = Depends(get_current_user)):
    ws = await verify_workspace_access(workspace_id, user)
    members = await db.find_many("workspace_members", {"workspace_id": workspace_id})
    return {"item": ws, "member_count": len(members)}


@router.patch("/workspaces/{workspace_id}")
async def update_workspace(workspace_id: str, body: WorkspaceUpdate, user: dict = Depends(get_current_user)):
    await verify_workspace_access(workspace_id, user)
    updated = await db.update_one("workspaces", {"id": workspace_id}, {"name": body.name.strip()})
    return {"item": updated}

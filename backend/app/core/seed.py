from __future__ import annotations

import logging
from uuid import uuid4

from app.config.settings import get_settings
from app.core.security import hash_password
from app.core.storage import db, utc_now_iso

logger = logging.getLogger("retriveos.seed")

DEMO_EMAIL = "demo@retriveos.dev"
DEMO_PASSWORD = "RetriveOsDemo123!"
DEMO_NAME = "Demo Engineer"
DEMO_WORKSPACE = "RetriveOs Demo Workspace"


async def seed_demo_account() -> None:
    """
    Idempotently seeds a local development demo account when ENVIRONMENT == 'development'
    so users can immediately log in without manual setup.
    Never creates default credentials in production.
    """
    settings = get_settings()
    if settings.ENVIRONMENT == "production":
        return

    existing = await db.find_one("users", {"email": DEMO_EMAIL})
    if existing:
        return

    now = utc_now_iso()
    user_id = str(uuid4())
    ws_id = str(uuid4())

    await db.insert_one(
        "users",
        {
            "id": user_id,
            "email": DEMO_EMAIL,
            "name": DEMO_NAME,
            "password_hash": hash_password(DEMO_PASSWORD),
            "role": "owner",
            "default_workspace_id": ws_id,
            "created_at": now,
        },
    )
    await db.insert_one(
        "workspaces",
        {
            "id": ws_id,
            "name": DEMO_WORKSPACE,
            "slug": f"retriveos-demo-{ws_id[:6]}",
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
    logger.info("Seeded development demo account: %s", DEMO_EMAIL)

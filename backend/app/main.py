from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.analytics_settings import router as analytics_settings_router
from app.api.auth import router as auth_router
from app.api.documents import router as documents_router
from app.api.eval_experiments import router as eval_experiments_router
from app.api.pipeline_agents import router as pipeline_agents_router
from app.api.playground_deployments import external_router, router as playground_deployments_router
from app.api.projects import router as projects_router
from app.config.settings import get_settings
from app.core.seed import seed_demo_account
from app.core.storage import db
from app.rag.providers import ProviderStatus

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s [%(name)s] %(message)s")
logger = logging.getLogger("retriveos")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    warnings = settings.validate_startup()
    for w in warnings:
        logger.warning(w)
    await db.connect()
    await seed_demo_account()
    logger.info("Storage initialized: %s | AI mode: %s", db.storage_mode, "mock" if settings.effective_mock_mode else "live")
    yield
    await db.disconnect()


settings = get_settings()

app = FastAPI(
    title="RetriveOs API",
    version="1.0.0",
    description="Autonomous RAG Engineering Platform backend API.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def safe_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled server error on %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": "An internal server error occurred."})


# Versioned API routers (/api/v1/...)
API_PREFIX = "/api/v1"
app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(projects_router, prefix=API_PREFIX)
app.include_router(documents_router, prefix=API_PREFIX)
app.include_router(pipeline_agents_router, prefix=API_PREFIX)
app.include_router(eval_experiments_router, prefix=API_PREFIX)
app.include_router(playground_deployments_router, prefix=API_PREFIX)
app.include_router(analytics_settings_router, prefix=API_PREFIX)

# External API key endpoint (/v1/query)
app.include_router(external_router)


@app.get("/health")
async def health():
    s = get_settings()
    return {
        "status": "ok",
        "environment": s.ENVIRONMENT,
        "mode": "mock" if s.effective_mock_mode else "live",
        "storage_mode": db.storage_mode,
        "providers": ProviderStatus.status(),
    }


@app.get("/api/providers")
async def legacy_providers():
    s = get_settings()
    return {
        "items": ProviderStatus.status(),
        "mode": "mock" if s.effective_mock_mode else "live",
        "storage_mode": db.storage_mode,
    }

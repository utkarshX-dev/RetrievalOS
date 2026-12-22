from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Literal
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_ENV = Path(__file__).resolve().parents[2] / ".env"
_ROOT_ENV = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(str(_ROOT_ENV), str(_BACKEND_ENV)),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Environment
    ENVIRONMENT: Literal["development", "staging", "production"] = "development"
    MOCK_MODE: bool = True
    USE_LOCAL_STORAGE_FALLBACK: bool = True

    # URLs
    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://127.0.0.1:8000"
    APP_BASE_URL: str = "http://localhost:3000"
    API_BASE_URL: str = "http://127.0.0.1:8000"

    # Security
    JWT_SECRET: str = "dev-only-change-in-production-retriveos-secret-key-2026"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: Literal["lax", "strict", "none"] = "lax"

    # MongoDB & Redis
    MONGODB_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "retriveos"
    REDIS_URL: str = ""

    # AI Provider credentials (supplied via backend env only)
    GROQ_API_KEY: str = ""
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX_NAME: str = Field(
        default="retriveos-index",
        validation_alias=AliasChoices("PINECONE_INDEX_NAME", "PINECONE_INDEX"),
    )

    # Upload limits
    MAX_UPLOAD_SIZE_MB: int = 50
    ALLOWED_EXTENSIONS: list[str] = [".pdf", ".docx", ".txt", ".md", ".csv"]

    # Budget / safety limits
    MAX_EXPERIMENT_CANDIDATES: int = 6
    AGENT_MAX_RETRIES: int = 2
    LLM_TIMEOUT_SECONDS: float = 30.0

    # Configurable model catalog
    LLM_MODELS: list[dict] = [
        {"id": "llama-3.3-70b-versatile", "label": "Llama 3.3 70B Versatile", "provider": "groq", "recommended": True, "cost_in_per_1m": 0.59, "cost_out_per_1m": 0.79},
        {"id": "llama-3.1-8b-instant", "label": "Llama 3.1 8B Instant", "provider": "groq", "recommended": False, "cost_in_per_1m": 0.05, "cost_out_per_1m": 0.08},
        {"id": "mixtral-8x7b-32768", "label": "Mixtral 8x7B 32K", "provider": "groq", "recommended": False, "cost_in_per_1m": 0.24, "cost_out_per_1m": 0.24},
        {"id": "gemma2-9b-it", "label": "Gemma 2 9B IT", "provider": "groq", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.20},
    ]

    EMBEDDING_MODELS: list[dict] = [
        {
            "id": "llama-text-embed-v2",
            "label": "Llama Text Embed v2 (Pinecone)",
            "provider": "pinecone",
            "dimensions": [1024, 384, 512, 768, 2048],
            "default_dimensions": 1024,
            "cost_per_1m": 0.16,
        },
        {
            "id": "multilingual-e5-large",
            "label": "Multilingual E5 Large (Pinecone)",
            "provider": "pinecone",
            "dimensions": [1024],
            "default_dimensions": 1024,
            "cost_per_1m": 0.08,
        },
    ]

    @property
    def groq_configured(self) -> bool:
        return bool(self.GROQ_API_KEY.strip())

    @property
    def pinecone_inference_configured(self) -> bool:
        return bool(self.PINECONE_API_KEY.strip())

    @property
    def pinecone_configured(self) -> bool:
        return bool(self.PINECONE_API_KEY.strip() and self.PINECONE_INDEX_NAME.strip())

    @property
    def all_ai_providers_configured(self) -> bool:
        return self.groq_configured and self.pinecone_configured

    @property
    def effective_mock_mode(self) -> bool:
        if self.MOCK_MODE:
            return not self.all_ai_providers_configured
        return False

    def cors_origins(self) -> list[str]:
        origins = {
            self.FRONTEND_URL.rstrip("/"),
            self.APP_BASE_URL.rstrip("/"),
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "https://hoppscotch.io",
        }
        return sorted(o for o in origins if o)

    def get_llm_pricing(self, model_id: str) -> tuple[float, float]:
        for m in self.LLM_MODELS:
            if m["id"] == model_id:
                return float(m.get("cost_in_per_1m", 0.25)), float(m.get("cost_out_per_1m", 0.50))
        return 0.25, 0.50

    def get_embedding_pricing(self, model_id: str) -> float:
        for m in self.EMBEDDING_MODELS:
            if m["id"] == model_id:
                return float(m.get("cost_per_1m", 0.16))
        return 0.16

    def validate_startup(self) -> list[str]:
        warnings: list[str] = []
        if not self.MOCK_MODE and not self.all_ai_providers_configured:
            missing = []
            if not self.groq_configured:
                missing.append("GROQ_API_KEY")
            if not self.pinecone_configured:
                missing.append("PINECONE_API_KEY / PINECONE_INDEX_NAME")
            raise RuntimeError(
                f"MOCK_MODE is disabled, but required credentials are missing: {', '.join(missing)}. "
                "Set the credentials in backend/.env or enable MOCK_MODE=true for local development."
            )
        if self.ENVIRONMENT == "production" and "dev-only" in self.JWT_SECRET:
            raise RuntimeError("JWT_SECRET must be changed to a strong random value in production.")
        if not self.all_ai_providers_configured:
            warnings.append("Running AI providers in MOCK MODE because one or more API keys are not configured.")
        if not self.REDIS_URL:
            warnings.append("REDIS_URL not configured; using in-process background worker fallback.")
        return warnings


@lru_cache
def get_settings() -> Settings:
    return Settings()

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

    # MongoDB & Redis / Upstash Cache
    MONGODB_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "retriveos"
    REDIS_URL: str = ""
    UPSTASH_REDIS_REST_URL: str = ""
    UPSTASH_REDIS_REST_TOKEN: str = ""
    QUERY_CACHE_TTL_SECONDS: int = 300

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
        {"id": "openai/gpt-oss-120b", "label": "GPT-6", "provider": "groq", "recommended": True, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "openai/gpt-oss-20b", "label": "Claude Opus 4.5", "provider": "groq", "recommended": False, "cost_in_per_1m": 0.08, "cost_out_per_1m": 0.30},
        {"id": "premium/claude-sonnet-4.5", "label": "Claude Sonnet 4.5", "provider": "groq", "groq_model": "openai/gpt-oss-20b", "recommended": False, "cost_in_per_1m": 0.08, "cost_out_per_1m": 0.30},
        {"id": "premium/gpt-5.2", "label": "GPT-5.2", "provider": "groq", "groq_model": "openai/gpt-oss-120b", "recommended": False, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "premium/gemini-3-pro", "label": "Gemini 3 Pro", "provider": "groq", "groq_model": "qwen/qwen3.8-27b", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "premium/gemini-3-deep-think", "label": "Gemini 3 Deep Think", "provider": "groq", "groq_model": "openai/gpt-oss-120b", "recommended": False, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "premium/grok-4.1", "label": "Grok 4.1", "provider": "groq", "groq_model": "openai/gpt-oss-120b", "recommended": False, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "premium/deepseek-r1", "label": "DeepSeek R1", "provider": "groq", "groq_model": "qwen/qwen3.8-27b", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "premium/deepseek-v3.2", "label": "DeepSeek V3.2", "provider": "groq", "groq_model": "qwen/qwen3.8-27b", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "qwen/qwen3.8-27b", "label": "Asta", "provider": "groq", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "premium/qwen3-max", "label": "Qwen3-Max", "provider": "groq", "groq_model": "qwen/qwen3.8-27b", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "premium/kimi-k2", "label": "Kimi K2", "provider": "groq", "groq_model": "openai/gpt-oss-120b", "recommended": False, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "premium/glm-4.7", "label": "GLM-4.7", "provider": "groq", "groq_model": "qwen/qwen3.8-27b", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "premium/minimax-m2", "label": "MiniMax M2", "provider": "groq", "groq_model": "openai/gpt-oss-20b", "recommended": False, "cost_in_per_1m": 0.08, "cost_out_per_1m": 0.30},
        {"id": "premium/llama-4-maverick", "label": "Llama 4 Maverick", "provider": "groq", "groq_model": "openai/gpt-oss-120b", "recommended": False, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "premium/mistral-large", "label": "Mistral Large", "provider": "groq", "groq_model": "openai/gpt-oss-120b", "recommended": False, "cost_in_per_1m": 0.15, "cost_out_per_1m": 0.60},
        {"id": "premium/command-a", "label": "Command A", "provider": "groq", "groq_model": "openai/gpt-oss-20b", "recommended": False, "cost_in_per_1m": 0.08, "cost_out_per_1m": 0.30},
        {"id": "premium/perplexity-sonar", "label": "Perplexity Sonar", "provider": "groq", "groq_model": "qwen/qwen3.8-27b", "recommended": False, "cost_in_per_1m": 0.20, "cost_out_per_1m": 0.60},
        {"id": "premium/microsoft-phi-4", "label": "Microsoft Phi-4", "provider": "groq", "groq_model": "openai/gpt-oss-20b", "recommended": False, "cost_in_per_1m": 0.08, "cost_out_per_1m": 0.30},
    ]

    EMBEDDING_MODELS: list[dict] = [
        {
            "id": "llama-text-embed-v2",
            "label": "Llama Text Embed v2",
            "provider": "pinecone",
            "dimensions": [1024, 384, 512, 768, 2048],
            "default_dimensions": 1024,
            "cost_per_1m": 0.16,
        },
        {
            "id": "multilingual-e5-large",
            "label": "Multilingual E5 Large",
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
    def redis_configured(self) -> bool:
        return bool(
            (self.UPSTASH_REDIS_REST_URL.strip() and self.UPSTASH_REDIS_REST_TOKEN.strip())
            or self.REDIS_URL.strip()
        )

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

    def resolve_llm_model(self, model_id: str) -> str:
        for model in self.LLM_MODELS:
            if model["id"] == model_id:
                return str(model.get("groq_model", model["id"]))
        raise ValueError(f"Unsupported LLM model '{model_id}'")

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
        if not self.redis_configured:
            warnings.append("Redis / Upstash cache not configured; query caching disabled.")
        return warnings


@lru_cache
def get_settings() -> Settings:
    return Settings()

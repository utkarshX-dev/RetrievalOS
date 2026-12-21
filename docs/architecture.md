# RetriveOs Architecture & Implementation Notes

## High-Level Data Flow

```text
Browser (Next.js App Router)
  │  REST + SSE (JWT / HTTP-only refresh cookie)
  ▼
FastAPI Backend (/api/v1/* and /v1/query)
  ├── Auth & Authorization (workspace_members + verify_project_access)
  ├── Background Job Manager (in-process async worker + SSE event queues)
  ├── Ingestion Pipeline (PDF, DOCX, TXT, MD, CSV → SHA-256 → sections → 8 chunking strategies)
  ├── Autonomous Orchestrator (A00) + Specialists (A01–A07) with Pydantic validation
  ├── Evaluation Engine (deterministic IR metrics vs model-based relevance/faithfulness)
  ├── Experiment Runner (bounded candidate search, delta tracking, promotion)
  ├── RAG Query Engine (embed → Pinecone namespace query → MongoDB chunk hydrate → rerank → Groq LLM)
  ├── Storage Layer (MongoDB + GridFS, or persistent local JSON/file fallback)
  └── Provider Adapters (Groq LLM, Pinecone Built-in Embeddings, Pinecone Vector DB)
```

## Storage Responsibilities

- **MongoDB GridFS** (`fs.files`, `fs.chunks`) — stores original binary uploads so documents remain recoverable.
- **MongoDB collections** — stores users, workspaces, memberships, projects, document metadata, sections, full chunk text, versions, pipelines, pipeline versions, agent runs/decisions, evaluation datasets/runs, experiments, deployments, hashed API keys, conversations, query logs, feedback, and jobs.
- **Pinecone** — stores vector embeddings, vector IDs, project namespaces, and minimal searchable metadata (`project_id`, `document_id`, `document_version`, `chunk_id`, `heading_path`, `is_active`). Full chunk text is always hydrated from MongoDB.

## Mock vs Live Integrations

| Component | Mock Mode (default without keys) | Live Mode (with env credentials) |
| --- | --- | --- |
| LLM Inference | Grounded sentence extraction from retrieved chunks | Groq Async API (`GROQ_API_KEY`) |
| Embeddings | Deterministic BLAKE2b token + trigram normalized vectors | Pinecone Inference API (`PINECONE_API_KEY`) |
| Vector Store | Persistent local JSON cosine store with strict namespace isolation | Pinecone Index (`PINECONE_API_KEY`, `PINECONE_INDEX_NAME`) |
| Database + Binary Storage | Persistent local JSON + file store under `backend/.dev_data/` | MongoDB + GridFS (`MONGODB_URI`) |
| Background Workers | In-process `asyncio` task runner with SSE subscriber queues | Same interface (ready for Redis/RQ when `REDIS_URL` is added) |

## Security Controls

- Passwords hashed with PBKDF2-HMAC-SHA256 (120,000 iterations).
- API keys stored solely as SHA-256 hashes; full secret returned once on creation.
- Project-level tenant isolation enforced on every endpoint (`403 Forbidden` on cross-workspace access) and at the vector namespace + metadata filter layer.
- Prompt-injection mitigation wraps retrieved document chunks inside `<context>...</context>` delimiters with explicit untrusted-data instructions.
- Sliding-window rate limiting on both hosted chatbots and external API key routes.
- Internal stack traces are logged server-side and never returned to clients.

## Known Limitations

- Password reset emails are not sent via SMTP in development mode; the endpoint returns `dev_reset_token` explicitly when `ENVIRONMENT=development`.
- Local reranking uses a deterministic hybrid dense+lexical scorer rather than a separate hosted cross-encoder API.
- Background jobs run in-process via `asyncio` when `REDIS_URL` is unset (suitable for single-node dev/staging; use a dedicated Redis worker queue for multi-replica production scaling).

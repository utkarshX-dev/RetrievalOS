# RetriveOs — Autonomous RAG Engineering Platform

**"Your Data. Our RAG. Engineered Autonomously."**

RetriveOs is a full-stack Autonomous RAG Engineering Platform built with **Next.js (App Router + TypeScript + Tailwind CSS)** and **FastAPI (Python + MongoDB/GridFS + Pinecone + Groq)**.

It goes far beyond a document chatbot: it ingests and analyzes documents, coordinates specialized agents to engineer validated RAG pipelines, executes deterministic evaluation suites and controlled experiments, deploys hosted chatbots and authenticated APIs, monitors real query logs, and handles incremental document updates via SHA-256 diffing.

---

## Architecture Overview

- **Frontend (`frontend/`)**: Pure dark monochromatic Next.js App Router UI matching the supplied Figma references (`Inter` + `IBM Plex Mono`, `#080808` canvas, thin `#292929` borders).
  - Public website: `/`, `/features`, `/how-it-works`, `/docs`
  - Authentication: `/login`, `/signup`, `/forgot-password`
  - Dashboard & Workspace: `/dashboard`, `/projects`, `/projects/new`, `/settings`, `/api-keys`
  - Project Engineering: `/projects/:id/{knowledge-base,pipeline,agents,evaluation,experiments,playground,deployments,api-keys,analytics,logs}`
  - Public Hosted Chatbot: `/chat/:slug`
- **Backend (`backend/`)**: Modular FastAPI service with versioned `/api/v1/*` routes and external `/v1/query` endpoint.
  - Auth & Isolation: PBKDF2-HMAC-SHA256 password hashing, JWT access tokens, rotating HTTP-only refresh cookies, workspace & project membership checks on every endpoint.
  - Storage: MongoDB + GridFS (automatic persistent local dev fallback under `backend/.dev_data/` when MongoDB is unreachable).
  - Ingestion: PDF, DOCX, TXT, MD, CSV extraction, structural profiling, SHA-256 duplicate/change detection, 8 deterministic chunking strategies, incremental chunk reuse & atomic version activation.
  - Providers: Provider abstraction for **Groq LLM**, **Pinecone Built-in Embeddings** (`llama-text-embed-v2`, `multilingual-e5-large`), and **Pinecone Vector DB** with isolated project namespaces.
  - Autonomous Agents: Central Orchestrator (A00) + 7 specialists (Document Analyzer, Chunking, Embedding Selector, Vector Config, Retrieval Optimizer, Evaluation, Optimization) with Pydantic-validated proposals and logged decisions.
  - Evaluation & Experiments: Auto-generated evaluation datasets, deterministic IR metrics (`Recall@K`, `Precision@K`, `MRR`, `NDCG`) separated from model-based metrics, controlled candidate comparisons, and winner promotion.
  - Deployments & Security: Access modes (`private`, `shareable`, `password`, `public`), SHA-256 hashed API keys shown once, sliding-window rate limiting, and prompt-injection delimited context assembly.

---

## Quick Start (Native — No Docker)

RetriveOs starts automatically in **MOCK MODE** when provider API keys are absent, using deterministic local embeddings, persistent vector search, and grounded answer extraction.

### One-Command Start

Run both **backend + frontend** together in one terminal (cross-platform, no Docker):

```bash
node start.js
```

Flags:

```bash
node start.js --open       # Open http://localhost:3000 automatically
node start.js --restart    # Stop existing listeners on 8000/3000 and relaunch
```

Or on Windows, double-click [`start.bat`](start.bat) / run [`start.ps1`](start.ps1):

```powershell
.\start.ps1
```

### Manual Start

#### 1. Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**.

### 3. Switching to Live Providers

Set these variables in `backend/.env` and restart the backend:

```env
GROQ_API_KEY=gsk_...
PINECONE_API_KEY=pcsk_...
PINECONE_INDEX_NAME=retriveos-index
MONGODB_URI=mongodb://localhost:27017
DATABASE_NAME=retriveos
MOCK_MODE=false
```

No code changes are required — live adapters activate automatically.

---

## Running with Docker

```bash
docker compose up --build
```

---

## Testing

```bash
# Backend end-to-end test suite (auth, isolation, ingestion, agents, eval, experiments, incremental updates, deployments, API keys)
cd backend
python -m pytest -v

# Frontend production build verification
cd frontend
npm run build
```

See [docs/architecture.md](docs/architecture.md) for the complete system architecture and honest breakdown of mock vs live integrations.

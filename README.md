# RetriveOs

### Autonomous RAG Engineering Platform

**Your Data. Your RAG. Engineered Autonomously.**

RetriveOs turns documents into production-ready retrieval pipelines. It combines document analysis, autonomous agent orchestration, retrieval evaluation, controlled experiments, deployment, and query analytics in one full-stack workspace.

[![Next.js](https://img.shields.io/badge/Next.js-16+-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Pinecone](https://img.shields.io/badge/Pinecone-000000)](https://www.pinecone.io/)

<p>
  <a href="#quick-start"><strong>Quick Start</strong></a> ·
  <a href="#capabilities"><strong>Capabilities</strong></a> ·
  <a href="#architecture"><strong>Architecture</strong></a> ·
  <a href="#configuration"><strong>Configuration</strong></a> ·
  <a href="#testing"><strong>Testing</strong></a> ·
  <a href="docs/architecture.md"><strong>Deep Dive</strong></a>
</p>

---

## Demo

[![RetriveOs demo poster](frontend/public/promo/promo-poster.jpg)](frontend/public/promo/textmatchcut-retrieveos.mp4)

> Select the poster to open the product demo video.

---

## What RetriveOs Does

RetriveOs is more than a document chatbot. It provides an engineering workflow for building and operating RAG systems:

```mermaid
flowchart LR
    A["Upload Documents"] --> B["Analyze & Chunk"]
    B --> C["Embed & Index"]
    C --> D["Build Pipeline"]
    D --> E["Evaluate"]
    E --> F["Run Experiments"]
    F --> G["Deploy"]
    G --> H["Monitor & Improve"]
```

| Stage | What happens |
| --- | --- |
| **Ingest** | Extract PDF, DOCX, TXT, MD, and CSV content and detect document changes |
| **Engineer** | Analyze structure and run 8 deterministic chunking strategies |
| **Orchestrate** | Use a central orchestrator and 7 specialist agents to propose pipeline changes |
| **Evaluate** | Generate test data and measure deterministic IR and model-based metrics |
| **Experiment** | Compare candidates and promote the strongest configuration |
| **Deploy** | Publish a hosted chatbot or authenticated external API |
| **Monitor** | Inspect query activity, analytics, feedback, and operational logs |

---

## Capabilities

### Document Intelligence

- SHA-256 duplicate and change detection
- Incremental chunk reuse and atomic document version activation
- Structural document profiling
- Configurable chunk size, overlap, headings, and section awareness

### Autonomous RAG Agents

- Central orchestrator: **A00**
- Specialists: Document Analyzer, Chunking, Embedding Selector, Vector Config, Retrieval Optimizer, Evaluation, and Optimization
- Pydantic-validated proposals
- Logged decisions and versioned pipeline state

### Retrieval Evaluation

- Auto-generated evaluation datasets
- Deterministic metrics: `Recall@K`, `Precision@K`, `MRR`, and `NDCG`
- Separate model-based relevance and faithfulness checks
- Bounded candidate experiments with measurable delta tracking

### Deployment & Access

- Private, shareable, password-protected, and public deployments
- One-time API-key secrets stored as SHA-256 hashes
- Sliding-window rate limiting
- External `POST /v1/query` endpoint
- Delimited, untrusted-document context assembly

### Workspace Experience

- Public product pages and dark monochromatic dashboard
- Project, knowledge-base, pipeline, agent, evaluation, and experiment views
- Playground for interactive retrieval testing
- Query logs, feedback, usage analytics, API-key management, and settings

---

## Architecture

```mermaid
flowchart TB
    subgraph Client["Next.js Frontend"]
        UI["App Router UI"]
        Dashboard["Projects & Workspaces"]
        Chat["Hosted Chatbot"]
    end

    subgraph API["FastAPI Backend"]
        Auth["Auth & Authorization"]
        Ingest["Ingestion Pipeline"]
        Agents["Agent Orchestrator"]
        Eval["Evaluation Engine"]
        Experiments["Experiment Runner"]
        RAG["RAG Query Engine"]
        Deploy["Deployment & API Keys"]
    end

    subgraph Data["Storage & Providers"]
        Mongo["MongoDB + GridFS"]
        Local["Local JSON / File Fallback"]
        Pinecone["Pinecone Vectors"]
        Groq["Groq LLM"]
    end

    UI --> Auth
    Dashboard --> Ingest
    Chat --> RAG
    Ingest --> Agents
    Agents --> Eval
    Eval --> Experiments
    Experiments --> Deploy
    RAG --> Pinecone
    RAG --> Mongo
    RAG --> Groq
    Auth --> Mongo
    Ingest --> Mongo
    API --> Local
```

The backend exposes versioned application routes at `/api/v1/*` and an external query route at `/v1/query`.

Read [docs/architecture.md](docs/architecture.md) for storage responsibilities, provider behavior, security controls, and known limitations.

---

## Quick Start

### Requirements

- Node.js 18+
- Python 3.10+
- npm
- MongoDB is optional; local persistent storage is used as a fallback
- Groq and Pinecone credentials are optional for local mock mode

### One-Command Launch

Runs the FastAPI backend and Next.js frontend together:

```bash
node start.js
```

Useful flags:

```bash
node start.js --open      # Open http://localhost:3000
node start.js --restart   # Clear ports 8000 and 3000, then relaunch
```

On Windows, you can also run:

```powershell
.\start.ps1
```

### Manual Setup

**Backend**

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The API health endpoint is available at [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health).

---

## Configuration

RetriveOs starts in mock mode when provider credentials are not configured. The launcher copies `backend/.env.example` to `backend/.env` automatically when possible.

```env
GROQ_API_KEY=
PINECONE_API_KEY=
PINECONE_INDEX_NAME=retriveos-index
MONGODB_URI=mongodb://localhost:27017
DATABASE_NAME=retriveos
JWT_SECRET=change-this-to-a-strong-random-secret
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://127.0.0.1:8000
ENVIRONMENT=development
MOCK_MODE=true
USE_LOCAL_STORAGE_FALLBACK=true
MAX_UPLOAD_SIZE_MB=50
```

To enable live providers, set the credentials and switch off mock mode:

```env
GROQ_API_KEY=gsk_...
PINECONE_API_KEY=pcsk_...
PINECONE_INDEX_NAME=retriveos-index
MONGODB_URI=mongodb://localhost:27017
DATABASE_NAME=retriveos
MOCK_MODE=false
```

### Provider Modes

| Component | Mock mode | Live mode |
| --- | --- | --- |
| LLM | Deterministic grounded answer extraction | Groq |
| Embeddings | Deterministic local vectors | Pinecone Built-in Embeddings |
| Vector search | Persistent local cosine store | Pinecone Index |
| Storage | Persistent local JSON and files | MongoDB + GridFS |
| Background jobs | In-process async runner | In-process runner until Redis is configured |

---

## Testing

```bash
# Backend end-to-end suite
cd backend
python -m pytest -v
```

```bash
# Frontend production build
cd frontend
npm run build
```

The backend suite covers authentication, project isolation, ingestion, autonomous agents, evaluation, experiments, incremental updates, deployments, and API keys.

---

## Project Structure

```text
RetrievalOS/
├── backend/
│   ├── app/
│   │   ├── agents/        # Orchestrator and specialist agents
│   │   ├── api/           # Versioned and external API routes
│   │   ├── core/          # Security, storage, jobs, and dependencies
│   │   ├── evaluation/    # IR and model-based evaluation
│   │   ├── experiments/   # Candidate comparison and promotion
│   │   ├── ingestion/     # Parsing, profiling, and chunking
│   │   └── rag/           # Retrieval engine and provider adapters
│   └── tests/
├── frontend/
│   └── src/
│       ├── app/           # Public pages and dashboard routes
│       ├── components/    # UI and workspace components
│       ├── lib/           # API and utility helpers
│       └── types/
├── docs/                  # Architecture and implementation notes
├── start.js               # Unified cross-platform launcher
└── package.json           # Unified launcher dependencies
```

---

## API Overview

RetriveOs provides versioned routes for the application workspace and an external API for deployed query access.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Create an account |
| `GET` | `/api/v1/projects` | List accessible projects |
| `POST` | `/api/v1/projects/{project_id}/documents` | Upload a document |
| `POST` | `/api/v1/projects/{project_id}/pipeline/build` | Build a pipeline |
| `POST` | `/api/v1/projects/{project_id}/evaluations/run` | Run evaluation |
| `POST` | `/api/v1/projects/{project_id}/experiments` | Create an experiment |
| `POST` | `/v1/query` | Query a deployed project by API key |

Full route details are available through the FastAPI documentation at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) while the backend is running.

---

## Security

- PBKDF2-HMAC-SHA256 password hashing
- JWT access tokens and HTTP-only refresh cookies
- Workspace and project membership checks
- SHA-256 hashed API keys
- Project-isolated vector namespaces
- Sliding-window rate limiting
- Prompt-injection-delimited document context

---

## Roadmap

- Redis-backed distributed background workers
- Hosted cross-encoder reranking
- Additional document parsers and embedding providers
- SMTP password recovery
- Multi-replica production deployment
- Expanded observability and tracing

---

<p align="center">
  <strong>RetriveOs — Your Data. Your RAG. Engineered Autonomously.</strong>
</p>

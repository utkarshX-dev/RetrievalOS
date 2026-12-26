"use client";

import { useState } from "react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";
import { cn } from "@/components/ui/primitives";

const docSections = [
  {
    id: "introduction",
    title: "Introduction",
    group: "Overview",
    content: (
      <>
        <p>
          <strong>RetriveOs</strong> is a workspace for building, evaluating, and operating AI assistants. Choose a General Assistant for open-ended help, a Knowledge Assistant grounded in your project documents, or a Hybrid Assistant that can combine project knowledge with public-web evidence when needed. Knowledge and Hybrid projects also include document understanding, retrieval pipelines, evaluation, experiments, deployment, and query analytics in one inspectable workflow.
        </p>
        <p>
          The platform works out of the box in <strong>MOCK MODE</strong> when external API keys are not configured. Knowledge and Hybrid projects use the configured embedding and vector-search providers; General projects can answer without an indexed project corpus. Configure providers in <code>backend/.env</code> to use live services.
        </p>
      </>
    ),
  },
  {
    id: "getting-started",
    title: "Getting Started",
    group: "Overview",
    content: (
      <>
        <p>Run both services locally in two terminals:</p>
        <pre><code>{`# Backend (FastAPI)
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend (Next.js)
cd frontend
npm install
npm run dev`}</code></pre>
        <p>
          Open <code>http://localhost:3000</code>, create an account via <strong>Get Started</strong>, and create your first project. MongoDB is used when reachable at <code>MONGODB_URI</code>; otherwise a persistent local development fallback activates under <code>backend/.dev_data/</code>.
        </p>
      </>
    ),
  },
  {
    id: "creating-project",
    title: "Creating Your First Project",
    group: "Overview",
    content: (
      <p>
        Every project belongs to an isolated workspace and selects an assistant mode. Knowledge and Hybrid projects additionally define their generation and embedding models, vector dimension, project namespace, and quality / latency / cost constraints. The Central Orchestrator uses those constraints when building or optimizing a retrieval pipeline.
      </p>
    ),
  },
  {
    id: "assistant-modes",
    title: "Assistant Modes",
    group: "Overview",
    content: (
      <>
        <p>Choose the mode that matches the sources your assistant should use:</p>
        <ul>
          <li><strong>General Assistant:</strong> answers open-ended questions without retrieving from a project knowledge base. It can use web search and fetch when a query needs public or current information.</li>
          <li><strong>Knowledge Assistant:</strong> answers from the selected project&apos;s indexed documents and their retrieved passages. It does not fall back to public-web search.</li>
          <li><strong>Hybrid Assistant:</strong> retrieves from project documents and can add public-web evidence when a query calls for information beyond the indexed corpus. Responses can cite project and web sources.</li>
        </ul>
        <p>
          These assistant modes are separate from the pipeline&apos;s <code>dense</code> or <code>hybrid</code> retrieval strategy. That retrieval setting describes how a Knowledge or Hybrid project searches its indexed documents; it does not select the assistant mode.
        </p>
      </>
    ),
  },
  {
    id: "document-ingestion",
    title: "Document Ingestion",
    group: "RAG Pipeline",
    content: (
      <>
        <p>
          Document ingestion is used by Knowledge and Hybrid projects. Supported formats: <strong>PDF</strong>, <strong>DOCX</strong>, <strong>TXT</strong>, <strong>Markdown (.md)</strong>, and <strong>CSV</strong> (up to 50 MB per file by default, configurable via <code>MAX_UPLOAD_SIZE_MB</code>).
        </p>
        <p>
          Each uploaded file is validated, hashed with SHA-256 for duplicate detection, stored in MongoDB GridFS (or local binary fallback), and queued in a background job that transitions through <code>UPLOADED → EXTRACTING → ANALYZING → CHUNKING → EMBEDDING → INDEXING → COMPLETED</code>.
        </p>
      </>
    ),
  },
  {
    id: "document-understanding",
    title: "Document Understanding",
    group: "RAG Pipeline",
    content: (
      <p>
        Extracted text is segmented by Markdown headings, numbered headings, PDF pages, or CSV row batches. RetriveOs classifies each section as <code>prose</code>, <code>table</code>, <code>code</code>, <code>faq</code>, or <code>list</code> and computes heading depth, token estimates, and complexity scores for Agent A01.
      </p>
    ),
  },
  {
    id: "chunking-strategies",
    title: "Chunking Strategies",
    group: "RAG Pipeline",
    content: (
      <>
        <p>The Chunking Agent recommends a configuration; a deterministic engine executes it. Supported strategies:</p>
        <ul>
          <li><code>recursive</code> — separator-aware hierarchical splitting</li>
          <li><code>semantic</code> — lexical similarity boundary grouping</li>
          <li><code>structure_aware</code> — heading-path enrichment + table/code/FAQ dispatch</li>
          <li><code>heading_based</code> — preserves full sections up to size limit</li>
          <li><code>table_aware</code> — repeats table headers inside every split chunk</li>
          <li><code>code_aware</code> — keeps fenced code blocks intact where feasible</li>
          <li><code>parent_child</code> — smaller retrieval chunks referencing parent section previews</li>
          <li><code>faq_aware</code> — preserves Q&amp;A pairs together</li>
        </ul>
      </>
    ),
  },
  {
    id: "embedding-models",
    title: "Embedding Models",
    group: "RAG Pipeline",
    content: (
      <p>
        RetriveOs uses Pinecone built-in inference embeddings (<code>llama-text-embed-v2</code> with configurable dimensions, and <code>multilingual-e5-large</code> at 1024 dimensions). Dimension compatibility is strictly validated so mismatched vector spaces are never mixed inside the same namespace.
      </p>
    ),
  },
  {
    id: "vector-db",
    title: "Vector Database Configuration",
    group: "RAG Pipeline",
    content: (
      <p>
        Every Knowledge or Hybrid project gets a dedicated Pinecone namespace plus metadata filters on <code>project_id</code> and <code>is_active</code>. Original chunk text is stored in MongoDB and hydrated after vector search, keeping Pinecone strictly for vector similarity and reference IDs.
      </p>
    ),
  },
  {
    id: "retrieval-reranking",
    title: "Retrieval & Reranking",
    group: "RAG Pipeline",
    content: (
      <p>
        For Knowledge and Hybrid assistant projects, choose between <strong>dense</strong> vector retrieval and <strong>hybrid</strong> retrieval (combining dense similarity with keyword-overlap scoring from active chunks). This pipeline retrieval setting is different from the <strong>Hybrid Assistant</strong> mode, which can add public-web evidence when needed. Optional reranking re-scores the expanded candidate pool and trims to <code>rerank_top_n</code> before assembling the LLM context.
      </p>
    ),
  },
  {
    id: "evaluation-metrics",
    title: "Evaluation Metrics",
    group: "Optimization",
    content: (
      <>
        <p>Knowledge and Hybrid projects can evaluate generated answers against indexed-document datasets. RetriveOs explicitly distinguishes deterministic IR metrics from model-based estimates:</p>
        <ul>
          <li><strong>Deterministic:</strong> Recall@K, Precision@K, MRR (Mean Reciprocal Rank), NDCG, Latency, Token Usage.</li>
          <li><strong>Model-based / Heuristic:</strong> Context Relevance, Answer Relevance, Faithfulness.</li>
        </ul>
      </>
    ),
  },
  {
    id: "experiments",
    title: "Experiments & Versioning",
    group: "Optimization",
    content: (
      <p>
        For Knowledge and Hybrid projects, experiments benchmark a baseline retrieval configuration against multiple candidates (bounded by <code>MAX_EXPERIMENT_CANDIDATES</code>) on a shared evaluation dataset. Promote a winning candidate to create a new immutable pipeline version, or roll back to any prior version from the Pipeline page.
      </p>
    ),
  },
  {
    id: "deployment",
    title: "Deployment & Hosted Chatbot",
    group: "Deploy & API",
    content: (
      <p>
        Create a deployment tied to any pipeline version to expose a hosted chatbot at <code>/chat/:slug</code>. Access modes are enforced on the backend: <code>private</code>, <code>shareable</code>, <code>password</code> (PBKDF2-hashed), and <code>public</code>. Deployments can be published, paused, resumed, or revoked at any time.
      </p>
    ),
  },
  {
    id: "api-reference",
    title: "API Authentication & Reference",
    group: "Deploy & API",
    content: (
      <>
        <p>
          Generate project-scoped API keys under <strong>API Keys</strong>. Keys are stored only as SHA-256 hashes; the full secret (<code>ro_live_...</code>) is displayed once on creation.
        </p>
        <pre><code>{`curl -X POST http://127.0.0.1:8000/v1/query \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ro_live_YOUR_KEY" \\
  -d '{
    "query": "How do I rotate API keys?",
    "conversation_id": "optional-id"
  }'`}</code></pre>
        <table>
          <thead>
            <tr>
              <th>Endpoint</th>
              <th>Method</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>/api/v1/auth/*</code></td><td>POST/GET</td><td>Signup, login, logout, refresh, reset, profile</td></tr>
            <tr><td><code>/api/v1/projects</code></td><td>GET/POST</td><td>List and create isolated projects</td></tr>
            <tr><td><code>/api/v1/projects/:id/documents</code></td><td>GET/POST</td><td>Upload &amp; list documents with async jobs</td></tr>
            <tr><td><code>/api/v1/documents/:id/versions</code></td><td>POST</td><td>Incremental SHA-256 version update</td></tr>
            <tr><td><code>/api/v1/projects/:id/pipeline/build</code></td><td>POST</td><td>Run multi-agent pipeline discovery</td></tr>
            <tr><td><code>/api/v1/projects/:id/evaluations/run</code></td><td>POST</td><td>Run evaluation suite &amp; store metrics</td></tr>
            <tr><td><code>/api/v1/projects/:id/experiments</code></td><td>GET/POST</td><td>Create &amp; compare optimization experiments</td></tr>
            <tr><td><code>/api/v1/projects/:id/query</code></td><td>POST</td><td>Playground RAG query (supports SSE stream)</td></tr>
            <tr><td><code>/api/v1/public/deployments/:slug/query</code></td><td>POST</td><td>Hosted chatbot endpoint</td></tr>
            <tr><td><code>/v1/query</code></td><td>POST</td><td>Authenticated external RAG API</td></tr>
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    group: "Policies",
    content: (
      <ul>
        <li>Passwords are hashed using PBKDF2-HMAC-SHA256 (120,000 iterations).</li>
        <li>Sessions use short-lived JWT access tokens + rotating HTTP-only refresh cookies.</li>
        <li>Every project endpoint verifies workspace membership and rejects unauthorized IDs with HTTP 403.</li>
        <li>Retrieved document chunks are wrapped inside XML delimiters and treated strictly as untrusted data to mitigate prompt injection.</li>
        <li>Provider API keys (<code>GROQ_API_KEY</code>, <code>PINECONE_API_KEY</code>) never leave the backend.</li>
      </ul>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    group: "Policies",
    content: (
      <p>
        Documents, chunks, vectors, and query logs remain strictly isolated per workspace and project. Deleting a document deletes its stored file, sections, chunks, and vector IDs; deleting a project purges all associated records and its namespace.
      </p>
    ),
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    group: "Policies",
    content: (
      <ul>
        <li><strong>Seeing MOCK MODE badge?</strong> Add <code>GROQ_API_KEY</code> and <code>PINECONE_API_KEY</code> in <code>backend/.env</code> and restart Uvicorn.</li>
        <li><strong>Seeing LOCAL DEV DB badge?</strong> MongoDB was not reachable on <code>MONGODB_URI</code>. Start MongoDB to switch automatically to MongoDB + GridFS.</li>
        <li><strong>No citations returned?</strong> Confirm documents reached status <code>COMPLETED</code> and have active chunks on the Knowledge Base page.</li>
      </ul>
    ),
  },
];

export default function DocsPage() {
  const [activeId, setActiveId] = useState("introduction");
  const groups = Array.from(new Set(docSections.map((s) => s.group)));

  return (
    <div className="min-h-screen bg-[#080B12] text-[#FFFFFF]">
      <PublicNavbar />

      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-12 lg:grid-cols-[240px_1fr] lg:px-[120px] lg:py-16">
        <aside className="lg:sticky lg:top-[96px] lg:self-start">
          <div className="mb-4 font-mono text-[10px] tracking-[1.2px] uppercase text-[#64748B]">
            DOCUMENTATION
          </div>
          <nav className="space-y-5">
            {groups.map((group) => (
              <div key={group}>
                <div className="mb-2 font-mono text-[9.5px] tracking-[0.8px] uppercase text-[#64748B]">
                  {group}
                </div>
                <ul className="space-y-1 border-l border-[#1E293B]">
                  {docSections
                    .filter((s) => s.group === group)
                    .map((sec) => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          onClick={() => setActiveId(sec.id)}
                          className={cn(
                            "-ml-px block border-l py-1 pl-3 text-[13px] transition-colors",
                            activeId === sec.id
                              ? "border-[#FFFFFF] text-[#FFFFFF]"
                              : "border-transparent text-[#94A3B8] hover:border-[#334155] hover:text-[#94A3B8]"
                          )}
                        >
                          {sec.title}
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 max-w-[820px]">
          <div className="mb-10 border-b border-[#1E293B] pb-8">
            <div className="font-mono text-[11px] tracking-[1.2px] text-[#94A3B8]">
              DOCS / RETRIVEOS V1
            </div>
            <h1 className="mt-3 text-[36px] font-medium tracking-[-1.6px] text-[#FFFFFF] sm:text-[44px]">
              Platform Documentation
            </h1>
            <p className="mt-3 text-[15px] leading-[24px] text-[#94A3B8]">
              Technical reference for the General, Knowledge, and Hybrid assistant modes,
              plus project setup, retrieval, evaluation, deployment, and REST APIs.
            </p>
          </div>

          <div className="space-y-12">
            {docSections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-[96px] border-b border-[#1E293B] pb-10 retrive-prose"
              >
                <div className="mb-2 font-mono text-[9.5px] tracking-[1px] uppercase text-[#64748B]">
                  {sec.group}
                </div>
                <h2 className="!mt-0 text-[24px] font-medium tracking-[-0.7px] text-[#FFFFFF]">
                  {sec.title}
                </h2>
                <div className="mt-4 text-[14.5px] leading-[24px]">{sec.content}</div>
              </section>
            ))}
          </div>
        </article>
      </div>

      <PublicFooter />
    </div>
  );
}

import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";
import { LinkButton } from "@/components/ui/primitives";

const lifecycle = [
  {
    id: "ingestion",
    num: "01",
    title: "Document Ingestion",
    owner: "Deterministic Parser + GridFS",
    description:
      "Uploaded files (PDF, DOCX, TXT, MD, CSV) are validated for extension and size, hashed with SHA-256 to prevent duplicates, and stored in MongoDB GridFS (or persistent local dev storage fallback). Long-running processing executes asynchronously in background jobs with live progress.",
  },
  {
    id: "analysis",
    num: "02",
    title: "Document Analysis",
    owner: "Document Analyzer Agent (A01)",
    description:
      "Extracted content is segmented by headings and page boundaries. RetriveOs detects tables, fenced code blocks, lists, FAQ patterns, heading depth, estimated token volume, and structural complexity.",
  },
  {
    id: "generation",
    num: "03",
    title: "Architecture Discovery & Pipeline Generation",
    owner: "Orchestrator (A00) + Specialists (A02–A05)",
    description:
      "The Central Orchestrator reads project quality, latency, and cost constraints and collects proposals from Chunking, Embedding, Vector Config, and Retrieval Optimization agents. All proposed parameters are validated by Pydantic before creating an immutable pipeline version.",
  },
  {
    id: "chunking",
    num: "04",
    title: "Deterministic Chunking & Indexing",
    owner: "Chunking Engine + Pinecone Adapter",
    description:
      "Chunks are generated deterministically (never by asking an LLM to copy text), fingerprinted by content hash and configuration fingerprint, embedded, and upserted into an isolated project namespace in Pinecone while full chunk text remains persisted in MongoDB.",
  },
  {
    id: "evaluation",
    num: "05",
    title: "Evaluation",
    owner: "Evaluation Agent (A06)",
    description:
      "Auto-generated question sets derived directly from indexed chunks run through the pipeline. Deterministic IR metrics (Recall@K, Precision@K, MRR, NDCG) are computed alongside explicitly labeled model-based quality estimates.",
  },
  {
    id: "optimization",
    num: "06",
    title: "Optimization & Experimentation",
    owner: "Optimization Agent (A07)",
    description:
      "Controlled experiments benchmark baseline vs. candidate retrieval, top-K, and reranking configurations under a shared dataset and budget cap. Winning configurations can be promoted to a new active pipeline version without touching production until approved.",
  },
  {
    id: "deployment",
    num: "07",
    title: "Deployment",
    owner: "Deployment Service + API Gateway",
    description:
      "Publish any versioned pipeline as a hosted chatbot URL (/chat/:slug) supporting private, shareable, password-protected, or public access modes, plus an authenticated POST /v1/query endpoint using hashed API keys and sliding-window rate limits.",
  },
  {
    id: "monitoring",
    num: "08",
    title: "Monitoring & Incremental Updates",
    owner: "Analytics + Diff Engine",
    description:
      "Every query records latency, token usage, estimated cost, retrieved sources, citations, and feedback. Updated documents compute SHA-256 section/chunk diffs, reusing unchanged embeddings and atomically swapping the active document version.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F4F4F4]">
      <PublicNavbar />

      <main className="mx-auto max-w-[1440px] px-6 py-16 lg:px-[120px] lg:py-24">
        <div className="max-w-[740px]">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-[6px] w-[6px] bg-[#F4F4F4]" />
            <span className="font-mono text-[11px] tracking-[1.4px] text-[#A2A2A2]">
              ENGINEERING LIFECYCLE
            </span>
          </div>
          <h1 className="text-[40px] font-medium leading-[1.06] tracking-[-2.2px] text-[#F4F4F4] sm:text-[54px]">
            How RetriveOs engineers production RAG pipelines.
          </h1>
          <p className="mt-5 text-[16px] leading-[26px] text-[#A2A2A2]">
            A hybrid of deterministic systems engineering and specialized AI agents —
            every recommendation is schema-validated, versioned, and verified with
            measurable evaluation runs.
          </p>
        </div>

        {/* Architecture Flow Diagram */}
        <div className="mt-14 overflow-x-auto rounded-[8px] border border-[#292929] bg-[#0B0B0B] p-6">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[1.2px] text-[#858585]">
            <span>END-TO-END RAG PIPELINE ARCHITECTURE</span>
            <span>FIG. 03</span>
          </div>
          <div className="grid min-w-[760px] grid-cols-6 gap-3 font-mono text-[10px]">
            {[
              { step: "INGEST", title: "Upload & Parse", sub: "GridFS + SHA-256" },
              { step: "ANALYZE", title: "Structure Profile", sub: "Agent A01" },
              { step: "CHUNK", title: "Deterministic Split", sub: "8 strategies" },
              { step: "INDEX", title: "Embed & Upsert", sub: "Pinecone Namespace" },
              { step: "RETRIEVE", title: "Hybrid + Rerank", sub: "MongoDB hydrate" },
              { step: "SERVE", title: "Groq LLM + Cite", sub: "Chat / API / Eval" },
            ].map((node, i) => (
              <div key={node.step} className="relative rounded-[6px] border border-[#292929] bg-[#101010] p-3.5">
                <div className="text-[#777777]">0{i + 1} / {node.step}</div>
                <div className="mt-2 font-sans text-[13px] font-medium text-[#F4F4F4]">{node.title}</div>
                <div className="mt-1 text-[#858585]">{node.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 8 Stages */}
        <div className="mt-16 border-t border-[#292929]">
          {lifecycle.map((item) => (
            <section
              key={item.id}
              id={item.id}
              className="grid gap-4 border-b border-[#202020] py-10 lg:grid-cols-[80px_280px_1fr] lg:gap-8"
            >
              <div className="font-mono text-[12px] text-[#777777]">{item.num}</div>
              <div>
                <h2 className="text-[20px] font-medium tracking-[-0.4px] text-[#F4F4F4]">
                  {item.title}
                </h2>
                <div className="mt-1.5 font-mono text-[10px] tracking-[0.5px] uppercase text-[#858585]">
                  {item.owner}
                </div>
              </div>
              <p className="text-[15px] leading-[25px] text-[#A2A2A2]">
                {item.description}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-8">
          <div>
            <h2 className="text-[24px] font-medium tracking-[-0.8px] text-[#F4F4F4]">
              Ready to build your first pipeline?
            </h2>
            <p className="mt-1.5 text-[14px] text-[#A2A2A2]">
              Runs immediately in development mock mode with zero external API keys required.
            </p>
          </div>
          <div className="flex gap-3">
            <LinkButton href="/docs" variant="secondary" arrow>
              Read Docs
            </LinkButton>
            <LinkButton href="/signup" arrow>
              Get Started
            </LinkButton>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";
import { Eyebrow, LinkButton } from "@/components/ui/primitives";
import { ScrollProgress } from "@/components/aceternity/ScrollProgress";
import { TracingBeam } from "@/components/aceternity/TracingBeam";
import { BrutalReveal } from "@/components/aceternity/MotionPrimitives";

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
    <div className="min-h-screen bg-[#080B12] text-[#FFFFFF]">
      <ScrollProgress />
      <PublicNavbar />

      <main className="mx-auto max-w-[1440px] px-6 py-16 lg:px-[104px] lg:py-24">
        <div className="max-w-[760px]">
          <div className="mb-4">
            <Eyebrow>ENGINEERING LIFECYCLE</Eyebrow>
          </div>
          <h1 className="text-[40px] font-bold leading-[1.04] tracking-[-0.04em] text-[#FFFFFF] sm:text-[54px]">
            How RetriveOs engineers{" "}
            <span className="highlighter-mark">production</span> RAG pipelines.
          </h1>
          <p className="mt-5 text-[16px] leading-[1.6] text-[#94A3B8]">
            A hybrid of deterministic systems engineering and specialized AI agents —
            every recommendation is schema-validated, versioned, and verified with
            measurable evaluation runs.
          </p>
        </div>

        {/* Architecture Flow Diagram */}
        <div className="mt-14 overflow-x-auto rounded-2xl border border-[#1E293B] bg-[#111827] p-6 shadow-[0_20px_52px_rgba(0,0,0,0.25)]">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px] font-bold tracking-[1.2px] text-[#2563EB]">
            <span>END-TO-END RAG PIPELINE ARCHITECTURE</span>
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
              <div key={node.step} className="relative rounded-xl border border-[#1E293B] bg-[#111827] p-3.5 brutal-card-hover">
                <div className="text-[#2563EB] font-bold">0{i + 1} / {node.step}</div>
                <div className="mt-2 font-sans text-[13px] font-bold text-[#FFFFFF]">{node.title}</div>
                <div className="mt-1 text-[#94A3B8]">{node.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 8 Stages with Aceternity TracingBeam */}
        <div className="mt-16">
          <TracingBeam>
            <div className="space-y-4">
              {lifecycle.map((item, i) => (
                <BrutalReveal key={item.id} delay={i * 0.03}>
                  <section
                    id={item.id}
                    className="grid gap-4 rounded-2xl border border-[#1E293B] bg-[#111827] p-6 lg:grid-cols-[72px_280px_1fr] lg:gap-8 brutal-card-hover"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/12 font-mono text-[12px] font-semibold text-[#93C5FD]">
                      {item.num}
                    </div>
                    <div>
                      <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
                        {item.title}
                      </h2>
                      <div className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.5px] uppercase text-[#2563EB]">
                        {item.owner}
                      </div>
                    </div>
                    <p className="text-[14.5px] leading-[1.6] text-[#94A3B8]">
                      {item.description}
                    </p>
                  </section>
                </BrutalReveal>
              ))}
            </div>
          </TracingBeam>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#2563EB]/25 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.14),transparent_55%),#111827] p-8 shadow-[0_24px_72px_rgba(0,0,0,0.28)]">
          <div>
            <h2 className="text-[24px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
              Ready to build your first pipeline?
            </h2>
            <p className="mt-1.5 text-[14px] text-[#94A3B8]">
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

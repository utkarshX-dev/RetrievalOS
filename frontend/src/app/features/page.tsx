import { Check } from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";
import { Eyebrow, LinkButton } from "@/components/ui/primitives";
import { ScrollProgress } from "@/components/aceternity/ScrollProgress";
import { BrutalReveal } from "@/components/aceternity/MotionPrimitives";

const features = [
  {
    eyebrow: "01 / DISCOVER",
    title: "Autonomous RAG Architecture Discovery",
    description:
      "RetriveOs analyzes the structure and content of your documents, coordinates specialized agents, and generates a validated RAG architecture tuned to your quality, latency, and cost constraints.",
    bullets: [
      "Corpus-aware architecture search",
      "Schema-validated pipeline generation",
      "Constraint-weighted recommendations",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Architecture search</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">ORCHESTRATOR</span>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center font-mono text-[9.5px]">
          {[
            ["01 / INPUT", "Documents"],
            ["02 / SPLIT", "Structure-aware"],
            ["03 / SEARCH", "Hybrid retrieval"],
            ["04 / RANK", "Reranker"],
          ].map(([k, v]) => (
            <div key={k} className="rounded border border-[#1E293B] bg-[#111827] p-2.5">
              <div className="text-[#64748B]">{k}</div>
              <div className="mt-1 text-[#FFFFFF]">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 border-t border-[#1E293B] pt-3 font-mono text-[10px]">
          <div className="flex justify-between text-[#FFFFFF]">
            <span>A / Hybrid + rerank</span>
            <span>92.4%</span>
          </div>
          <div className="flex justify-between text-[#64748B]">
            <span>B / Dense only</span>
            <span>85.8%</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    eyebrow: "02 / STRUCTURE",
    title: "Adaptive and Structure-Aware Chunking",
    description:
      "Split documents at meaningful boundaries instead of relying on blind character slicing. Deterministic engines preserve headings, tables, code blocks, and FAQ pairs with full source metadata.",
    bullets: [
      "8 deterministic chunking strategies",
      "Heading-path metadata enrichment",
      "Table header and code-fence preservation",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Chunk Inspector</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">DOCUMENT VIEW</span>
        </div>
        <div className="mb-3 rounded border border-[#1E293B] bg-[#111827] px-3 py-2 font-mono text-[11px] text-[#FFFFFF]">
          integration-guide.md
        </div>
        <div className="grid grid-cols-4 gap-1.5 font-mono text-[9.5px] text-[#94A3B8]">
          {["Heading", "Body", "Code block", "Table"].map((t) => (
            <div key={t} className="rounded border border-[#1E293B] bg-[#1E293B] py-1.5 text-center">
              {t}
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1.5 font-mono text-[10px] text-[#94A3B8]">
          <div className="flex justify-between border-b border-[#1E293B] py-1.5">
            <span>01 Authentication overview</span>
            <span>284 tokens</span>
          </div>
          <div className="flex justify-between border-b border-[#1E293B] py-1.5">
            <span>02 Token refresh example</span>
            <span>312 tokens</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span>03 Error handling</span>
            <span>149 tokens</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    eyebrow: "03 / EMBED",
    title: "Embedding Configuration & Dimension Safety",
    description:
      "Select supported embedding models and validate index dimensions before ingestion. RetriveOs prevents mixing incompatible vector dimensions inside the same Pinecone namespace.",
    bullets: [
      "Pinecone built-in inference models",
      "Strict dimension compatibility checks",
      "Isolated per-project vector namespaces",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Embedding profile</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">DIMENSION CHECK</span>
        </div>
        <div className="space-y-4 font-mono text-[10px]">
          {[
            { name: "llama-text-embed-v2", dim: "1024d", width: "92%" },
            { name: "multilingual-e5-large", dim: "1024d", width: "86%" },
          ].map((m) => (
            <div key={m.name}>
              <div className="mb-1.5 flex justify-between text-[#FFFFFF]">
                <span>{m.name}</span>
                <span className="text-[#94A3B8]">{m.dim}</span>
              </div>
              <div className="h-1.5 w-full rounded bg-[#1E293B]">
                <div className="h-full rounded bg-[#CBD5E1]" style={{ width: m.width }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    eyebrow: "04 / RETRIEVE",
    title: "Intelligent Retrieval & Hybrid Reranking",
    description:
      "Compare dense vector similarity and hybrid keyword-boosted retrieval with configurable top-K depth and optional reranking. Hydrate exact source text from MongoDB rather than relying solely on vector metadata.",
    bullets: [
      "Dense and hybrid retrieval modes",
      "Configurable top-K & rerank cutoff",
      "Metadata filtering & tenant scoping",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Retrieval comparison</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">SAME QUERY</span>
        </div>
        <div className="mb-3 rounded border border-[#1E293B] bg-[#111827] px-3 py-2 text-[11px] text-[#FFFFFF]">
          “How do I rotate an API key?”
        </div>
        <div className="grid grid-cols-2 gap-3 font-mono text-[10px]">
          <div className="rounded border border-[#1E293B] bg-[#111827] p-3 text-[#64748B]">
            <div className="mb-2 text-[#94A3B8]">BASELINE</div>
            <div>01 Access roles</div>
            <div>02 Credential overview</div>
            <div>03 Rotate an API key</div>
          </div>
          <div className="rounded border border-[#334155] bg-[#1E293B] p-3 text-[#FFFFFF]">
            <div className="mb-2">OPTIMIZED</div>
            <div>01 Rotate an API key</div>
            <div>02 API key lifecycle</div>
            <div>03 Revocation guide</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    eyebrow: "05 / EVALUATE",
    title: "Automated Evaluation & Metric Separation",
    description:
      "Auto-generate grounded evaluation suites from indexed chunks and measure deterministic IR metrics (Recall@K, Precision@K, MRR, NDCG) separately from model-based quality estimates.",
    bullets: [
      "Deterministic IR calculations",
      "Model-based relevance & faithfulness flags",
      "Inspectable per-case evidence traces",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Evaluation report</span>
          <span className="rounded border border-[#334155] px-2 py-0.5 font-mono text-[9px] text-[#FFFFFF]">
            PASS
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Recall@K", "92.4%", "DETERMINISTIC"],
            ["MRR", "0.89", "DETERMINISTIC"],
            ["Faithfulness", "0.94", "MODEL-BASED"],
          ].map(([k, v, tag]) => (
            <div key={k} className="rounded border border-[#1E293B] bg-[#111827] p-3">
              <div className="text-[10px] text-[#64748B]">{k}</div>
              <div className="mt-1 text-[20px] font-medium text-[#FFFFFF]">{v}</div>
              <div className="mt-1 font-mono text-[8px] text-[#64748B]">{tag}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    eyebrow: "06 / COMPARE",
    title: "Experiment Tracking & Controlled Optimization",
    description:
      "Run multi-candidate experiments against a shared evaluation dataset, compare side-by-side quality and latency deltas, and promote winning configurations into versioned pipelines.",
    bullets: [
      "Pinned baselines & delta tracking",
      "Configurable experiment budgets",
      "One-click winner promotion",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Experiment history</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">TRACKED RUNS</span>
        </div>
        <svg viewBox="0 0 420 110" className="h-[110px] w-full">
          {[22, 50, 78, 100].map((y) => (
            <line key={y} x1="0" y1={y} x2="420" y2={y} stroke="#1E293B" strokeWidth="1" />
          ))}
          <polyline points="20,86 110,72 200,56 290,42 390,26" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          {[
            [20, 86],
            [110, 72],
            [200, 56],
            [290, 42],
            [390, 26],
          ].map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="3" fill="#FFFFFF" />
          ))}
        </svg>
      </div>
    ),
  },
  {
    eyebrow: "07 / DIAGNOSE",
    title: "Query Trace & Failure Diagnosis",
    description:
      "Every Playground, hosted chatbot, and API query records a structured trace: original query, embedding status, retrieved candidates, scores, reranking order, context preview, citations, latency, and token usage.",
    bullets: [
      "Stage-by-stage query trace inspector",
      "Prompt-injection delimited context",
      "Inline [n] citation mapping to chunks",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Trace Inspector</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">TRACE LOG</span>
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono text-[9.5px]">
          {[
            ["01 / EMBED", "Query embedded"],
            ["02 / RETRIEVE", "Top-K scored"],
            ["03 / GENERATE", "Grounded answer"],
          ].map(([k, v]) => (
            <div key={k} className="rounded border border-[#1E293B] bg-[#111827] p-2.5">
              <div className="text-[#64748B]">{k}</div>
              <div className="mt-1 text-[#FFFFFF]">{v}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    eyebrow: "08 / INDEX",
    title: "Incremental Document Updates & Diffing",
    description:
      "Cryptographic SHA-256 file and section content hashes detect unchanged documents instantly. Updated files re-embed only modified chunks when pipeline fingerprints match, then atomically swap the active version.",
    bullets: [
      "SHA-256 duplicate & change detection",
      "Section & chunk hash reuse",
      "Atomic version switch & obsolete cleanup",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Index activity</span>
          <span className="font-mono text-[9.5px] text-[#FFFFFF]">SYNC COMPLETE</span>
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono">
          {[
            ["02", "REUSED"],
            ["01", "ADDED"],
            ["01", "REMOVED"],
          ].map(([n, l]) => (
            <div key={l} className="rounded border border-[#1E293B] bg-[#111827] p-3 text-center">
              <div className="text-[20px] font-medium text-[#FFFFFF]">{n}</div>
              <div className="text-[9px] text-[#64748B]">{l}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    eyebrow: "09 / VERSION",
    title: "Pipeline Versioning & Rollback",
    description:
      "Every generated, manually edited, or promoted pipeline configuration is stored as an immutable version linked to its evaluation snapshot. Roll back cleanly at any time.",
    bullets: [
      "Clear draft / evaluated / active lifecycle",
      "Evaluation metrics attached to versions",
      "Instant rollback without re-ingestion",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Pipeline versions</span>
          <span className="font-mono text-[9.5px] text-[#64748B]">RELEASE HISTORY</span>
        </div>
        <div className="space-y-2 font-mono text-[10px]">
          {[
            ["v04", "Hybrid + rerank", "LIVE"],
            ["v03", "Hybrid search", "ROLL BACK"],
            ["v02", "Dense retrieval", "ARCHIVED"],
          ].map(([v, label, state]) => (
            <div key={v} className="flex items-center justify-between rounded border border-[#1E293B] bg-[#111827] px-3 py-2">
              <span>
                <span className="mr-3 text-[#64748B]">{v}</span>
                <span className="text-[#FFFFFF]">{label}</span>
              </span>
              <span className={state === "LIVE" ? "text-[#FFFFFF]" : "text-[#64748B]"}>{state}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    eyebrow: "10 / DEPLOY",
    title: "Hosted Chatbots, APIs & Monitoring",
    description:
      "Publish any pipeline version as a hosted chatbot URL with backend-enforced access controls (private, shareable, password-protected, or public) and an authenticated POST /v1/query REST API.",
    bullets: [
      "Hashed API keys shown once on creation",
      "Per-key and per-deployment rate limits",
      "Live query logs, latency P50/P95 & feedback",
    ],
    card: (
      <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <span className="text-[12px] font-medium text-[#FFFFFF]">Deploy pipeline</span>
          <span className="font-mono text-[9.5px] text-[#FFFFFF]">● LIVE</span>
        </div>
        <div className="rounded border border-[#1E293B] bg-[#111827] p-3 font-mono text-[10px] text-[#94A3B8]">
          <div className="mb-1 text-[#64748B]">API ENDPOINT</div>
          <div className="text-[#FFFFFF]">POST &nbsp;/v1/query</div>
        </div>
        <div className="mt-3 flex justify-between font-mono text-[9.5px] text-[#64748B]">
          <span>HOSTED CHATBOT | API</span>
          <span>RATE LIMITED</span>
        </div>
      </div>
    ),
  },
];

const assistantModes = [
  {
    number: "01",
    name: "General Assistant",
    label: "OPEN-ENDED HELP",
    description:
      "Handle broad questions, brainstorming, and everyday tasks without needing an indexed project corpus. Web search and fetch are available when a query needs public or current information.",
    bestFor: "General knowledge, exploration, and assistance",
  },
  {
    number: "02",
    name: "Knowledge Assistant",
    label: "PROJECT SOURCES",
    description:
      "Answer using the documents indexed to your project, with responses grounded in retrieved project passages and citations. It does not switch to public-web search.",
    bestFor: "Internal documentation, policies, and research",
  },
  {
    number: "03",
    name: "Hybrid Assistant",
    label: "PROJECT + WEB",
    description:
      "Start with project knowledge, then bring in public-web evidence when a question needs information outside the indexed corpus. Responses can reference both source types.",
    bestFor: "Questions that span internal knowledge and the wider web",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#080B12] text-[#FFFFFF]">
      <ScrollProgress />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl">
        <section className="brutal-grid-bg border-b border-[#1E293B] px-4 pb-12 pt-16 sm:px-6 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="mb-4">
                <Eyebrow>PLATFORM CAPABILITIES</Eyebrow>
              </div>
              <h1 className="max-w-[580px] text-[42px] font-bold leading-[1.03] tracking-[-0.04em] text-[#FFFFFF] sm:text-[56px]">
                Everything between your{" "}
                <span className="highlighter-mark">data</span> and AI in production.
              </h1>
              <p className="mt-5 max-w-[490px] text-[16px] leading-[1.6] text-[#94A3B8]">
                Choose a General, Knowledge, or Hybrid Assistant for the way you work.
                Then inspect, evaluate, deploy, and improve it with one connected platform.
              </p>
            </div>

            <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-5 shadow-[0_20px_52px_rgba(0,0,0,0.25)]">
              <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3 text-[11px] font-semibold tracking-wide text-[#93C5FD]">
                <span>THREE MODES / SHARED PLATFORM</span>
              </div>
              <div className="space-y-3 font-mono text-[9.5px] font-bold text-[#94A3B8]">
                {[
                  { label: "DISCOVER", active: [1, 2], c: "#2563EB" },
                  { label: "EVALUATE", active: [2, 3, 4], c: "#2563EB" },
                  { label: "OPTIMIZE", active: [4, 5, 6], c: "#2563EB" },
                  { label: "DEPLOY", active: [6, 7, 8], c: "#2563EB" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-3">
                    <span className="w-20 shrink-0">{row.label}</span>
                    <div className="grid flex-1 grid-cols-10 gap-1">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <span
                          key={i}
                          className="h-4 rounded-sm border border-[#1E293B]"
                          style={{
                            backgroundColor: row.active.includes(i) ? row.c : "#1E293B",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-[#1E293B] pt-3 font-mono text-[9.5px] text-[#64748B]">
                <span>INPUT / PROMPT OR DOCUMENTS</span>
                <span>OUTPUT / ASSISTANT</span>
              </div>
            </div>
          </div>

          <div className="mt-14 flex items-center justify-between font-mono text-[10px] font-bold tracking-[1.2px] text-[#94A3B8]">
            <span>RETRIVEOS / FEATURES</span>
            <span className="text-[#2563EB]">{features.length} CAPABILITY GROUPS</span>
          </div>
        </section>

        <section className="border-b border-[#1E293B] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-7 max-w-[700px]">
            <Eyebrow>THREE ASSISTANT MODES</Eyebrow>
            <h2 className="mt-3 text-[30px] font-bold leading-[1.08] tracking-[-0.035em] text-[#FFFFFF] sm:text-[38px]">
              Start with the right kind of answer.
            </h2>
            <p className="mt-3 text-[14px] leading-[1.6] text-[#94A3B8]">
              Select a mode for each project. Knowledge and Hybrid modes add the document
              ingestion and retrieval workflow; General mode is for open-ended chat.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {assistantModes.map((mode) => (
              <article
                key={mode.name}
                className="rounded-2xl border border-[#1E293B] bg-[#111827] p-5 transition-colors hover:border-[#334155]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.8px] text-[#60A5FA]">
                    {mode.number} / {mode.label}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#60A5FA]" />
                </div>
                <h3 className="mt-5 text-[17px] font-semibold text-[#FFFFFF]">{mode.name}</h3>
                <p className="mt-2 min-h-[96px] text-[13px] leading-[1.6] text-[#94A3B8]">
                  {mode.description}
                </p>
                <div className="mt-4 border-t border-[#1E293B] pt-3">
                  <div className="font-mono text-[9px] tracking-[0.8px] text-[#64748B]">BEST FOR</div>
                  <div className="mt-1 text-[11px] text-[#CBD5E1]">{mode.bestFor}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="px-4 sm:px-6 lg:px-8">
          {features.map((feat, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <BrutalReveal key={feat.eyebrow}>
                <section className="grid items-center gap-10 border-b border-[#1E293B] py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
                  <div className={reversed ? "lg:order-2" : ""}>
                    <Eyebrow>{feat.eyebrow}</Eyebrow>
                    <h2 className="mt-3 text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#FFFFFF] sm:text-[36px]">
                      {feat.title}
                    </h2>
                    <p className="mt-4 text-[15px] leading-[1.6] text-[#94A3B8]">
                      {feat.description}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {feat.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2.5 text-[13.5px] text-[#CBD5E1]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-[#080B12]">
                            <Check size={12} strokeWidth={3} />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={reversed ? "lg:order-1" : ""}>{feat.card}</div>
                </section>
              </BrutalReveal>
            );
          })}
        </div>

        <section className="px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-[820px] rounded-3xl border border-[#2563EB]/25 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.14),transparent_65%),#111827] p-8 shadow-[0_24px_72px_rgba(0,0,0,0.28)] sm:p-12">
            <Eyebrow>NEXT / GET STARTED</Eyebrow>
            <h2 className="mx-auto mt-4 max-w-[640px] text-[34px] font-bold leading-[1.06] tracking-[-0.035em] text-[#FFFFFF] sm:text-[48px]">
              Pick a mode. Build an assistant you can measure and ship.
            </h2>
            <div className="mt-8 flex justify-center">
              <LinkButton href="/signup" size="lg" arrow>
                Get Started
              </LinkButton>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

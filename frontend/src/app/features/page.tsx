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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Architecture search</span>
          <span className="font-mono text-[9.5px] text-[#777777]">ORCHESTRATOR</span>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center font-mono text-[9.5px]">
          {[
            ["01 / INPUT", "Documents"],
            ["02 / SPLIT", "Structure-aware"],
            ["03 / SEARCH", "Hybrid retrieval"],
            ["04 / RANK", "Reranker"],
          ].map(([k, v]) => (
            <div key={k} className="rounded border border-[#292929] bg-[#101010] p-2.5">
              <div className="text-[#777777]">{k}</div>
              <div className="mt-1 text-[#F4F4F4]">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 border-t border-[#202020] pt-3 font-mono text-[10px]">
          <div className="flex justify-between text-[#F4F4F4]">
            <span>A / Hybrid + rerank</span>
            <span>92.4%</span>
          </div>
          <div className="flex justify-between text-[#777777]">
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Chunk Inspector</span>
          <span className="font-mono text-[9.5px] text-[#777777]">DOCUMENT VIEW</span>
        </div>
        <div className="mb-3 rounded border border-[#292929] bg-[#101010] px-3 py-2 font-mono text-[11px] text-[#F4F4F4]">
          integration-guide.md
        </div>
        <div className="grid grid-cols-4 gap-1.5 font-mono text-[9.5px] text-[#A2A2A2]">
          {["Heading", "Body", "Code block", "Table"].map((t) => (
            <div key={t} className="rounded border border-[#292929] bg-[#141414] py-1.5 text-center">
              {t}
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1.5 font-mono text-[10px] text-[#A2A2A2]">
          <div className="flex justify-between border-b border-[#202020] py-1.5">
            <span>01 Authentication overview</span>
            <span>284 tokens</span>
          </div>
          <div className="flex justify-between border-b border-[#202020] py-1.5">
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Embedding profile</span>
          <span className="font-mono text-[9.5px] text-[#777777]">DIMENSION CHECK</span>
        </div>
        <div className="space-y-4 font-mono text-[10px]">
          {[
            { name: "llama-text-embed-v2", dim: "1024d", width: "92%" },
            { name: "multilingual-e5-large", dim: "1024d", width: "86%" },
          ].map((m) => (
            <div key={m.name}>
              <div className="mb-1.5 flex justify-between text-[#F4F4F4]">
                <span>{m.name}</span>
                <span className="text-[#A2A2A2]">{m.dim}</span>
              </div>
              <div className="h-1.5 w-full rounded bg-[#1B1B1B]">
                <div className="h-full rounded bg-[#D6D6D6]" style={{ width: m.width }} />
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Retrieval comparison</span>
          <span className="font-mono text-[9.5px] text-[#777777]">SAME QUERY</span>
        </div>
        <div className="mb-3 rounded border border-[#292929] bg-[#101010] px-3 py-2 text-[11px] text-[#F4F4F4]">
          “How do I rotate an API key?”
        </div>
        <div className="grid grid-cols-2 gap-3 font-mono text-[10px]">
          <div className="rounded border border-[#202020] bg-[#101010] p-3 text-[#777777]">
            <div className="mb-2 text-[#A2A2A2]">BASELINE</div>
            <div>01 Access roles</div>
            <div>02 Credential overview</div>
            <div>03 Rotate an API key</div>
          </div>
          <div className="rounded border border-[#4A4A4A] bg-[#141414] p-3 text-[#F4F4F4]">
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Evaluation report</span>
          <span className="rounded border border-[#4A4A4A] px-2 py-0.5 font-mono text-[9px] text-[#F4F4F4]">
            PASS
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Recall@K", "92.4%", "DETERMINISTIC"],
            ["MRR", "0.89", "DETERMINISTIC"],
            ["Faithfulness", "0.94", "MODEL-BASED"],
          ].map(([k, v, tag]) => (
            <div key={k} className="rounded border border-[#292929] bg-[#101010] p-3">
              <div className="text-[10px] text-[#777777]">{k}</div>
              <div className="mt-1 text-[20px] font-medium text-[#F4F4F4]">{v}</div>
              <div className="mt-1 font-mono text-[8px] text-[#666666]">{tag}</div>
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Experiment history</span>
          <span className="font-mono text-[9.5px] text-[#777777]">TRACKED RUNS</span>
        </div>
        <svg viewBox="0 0 420 110" className="h-[110px] w-full">
          {[22, 50, 78, 100].map((y) => (
            <line key={y} x1="0" y1={y} x2="420" y2={y} stroke="#202020" strokeWidth="1" />
          ))}
          <polyline points="20,86 110,72 200,56 290,42 390,26" fill="none" stroke="#F4F4F4" strokeWidth="1.8" />
          {[
            [20, 86],
            [110, 72],
            [200, 56],
            [290, 42],
            [390, 26],
          ].map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="3" fill="#F4F4F4" />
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Trace Inspector</span>
          <span className="font-mono text-[9.5px] text-[#777777]">TRACE LOG</span>
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono text-[9.5px]">
          {[
            ["01 / EMBED", "Query embedded"],
            ["02 / RETRIEVE", "Top-K scored"],
            ["03 / GENERATE", "Grounded answer"],
          ].map(([k, v]) => (
            <div key={k} className="rounded border border-[#292929] bg-[#101010] p-2.5">
              <div className="text-[#777777]">{k}</div>
              <div className="mt-1 text-[#F4F4F4]">{v}</div>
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Index activity</span>
          <span className="font-mono text-[9.5px] text-[#F4F4F4]">SYNC COMPLETE</span>
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono">
          {[
            ["02", "REUSED"],
            ["01", "ADDED"],
            ["01", "REMOVED"],
          ].map(([n, l]) => (
            <div key={l} className="rounded border border-[#292929] bg-[#101010] p-3 text-center">
              <div className="text-[20px] font-medium text-[#F4F4F4]">{n}</div>
              <div className="text-[9px] text-[#777777]">{l}</div>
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Pipeline versions</span>
          <span className="font-mono text-[9.5px] text-[#777777]">RELEASE HISTORY</span>
        </div>
        <div className="space-y-2 font-mono text-[10px]">
          {[
            ["v04", "Hybrid + rerank", "LIVE"],
            ["v03", "Hybrid search", "ROLL BACK"],
            ["v02", "Dense retrieval", "ARCHIVED"],
          ].map(([v, label, state]) => (
            <div key={v} className="flex items-center justify-between rounded border border-[#292929] bg-[#101010] px-3 py-2">
              <span>
                <span className="mr-3 text-[#777777]">{v}</span>
                <span className="text-[#F4F4F4]">{label}</span>
              </span>
              <span className={state === "LIVE" ? "text-[#F4F4F4]" : "text-[#777777]"}>{state}</span>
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
      <div className="rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#202020] pb-3">
          <span className="text-[12px] font-medium text-[#F4F4F4]">Deploy pipeline</span>
          <span className="font-mono text-[9.5px] text-[#F4F4F4]">● LIVE</span>
        </div>
        <div className="rounded border border-[#292929] bg-[#101010] p-3 font-mono text-[10px] text-[#A2A2A2]">
          <div className="mb-1 text-[#777777]">API ENDPOINT</div>
          <div className="text-[#F4F4F4]">POST &nbsp;/v1/query</div>
        </div>
        <div className="mt-3 flex justify-between font-mono text-[9.5px] text-[#777777]">
          <span>HOSTED CHATBOT | API</span>
          <span>RATE LIMITED</span>
        </div>
      </div>
    ),
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F4F4F4]">
      <ScrollProgress />
      <PublicNavbar />

      <main className="mx-auto max-w-[1440px]">
        <section className="brutal-grid-bg border-b-2 border-[#262626] px-6 pt-16 pb-12 lg:px-[104px] lg:pt-[76px]">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="mb-4">
                <Eyebrow>PLATFORM CAPABILITIES</Eyebrow>
              </div>
              <h1 className="max-w-[580px] text-[42px] font-bold leading-[1.03] tracking-[-0.04em] text-[#F4F4F4] sm:text-[56px]">
                Everything required to engineer{" "}
                <span className="highlighter-mark">better</span> RAG systems.
              </h1>
              <p className="mt-5 max-w-[490px] text-[16px] leading-[1.6] text-[#B0B0B0]">
                RetriveOs discovers RAG architectures for your documents, evaluates
                them on real queries, and optimizes each pipeline before you deploy.
              </p>
            </div>

            <div className="rounded-[2px] border-2 border-[#353535] bg-[#0B0B0B] p-5 shadow-[6px_6px_0px_#FFE600]">
              <div className="mb-4 flex items-center justify-between border-b-2 border-[#252525] pb-3 font-mono text-[10px] font-bold tracking-[1px] text-[#FFE600]">
                <span>SYSTEM / LIFECYCLE</span>
                <span>FIG. 01</span>
              </div>
              <div className="space-y-3 font-mono text-[9.5px] font-bold text-[#9A9A9A]">
                {[
                  { label: "DISCOVER", active: [1, 2], c: "#FFE600" },
                  { label: "EVALUATE", active: [2, 3, 4], c: "#39FF88" },
                  { label: "OPTIMIZE", active: [4, 5, 6], c: "#FFE600" },
                  { label: "DEPLOY", active: [6, 7, 8], c: "#39FF88" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-3">
                    <span className="w-20 shrink-0">{row.label}</span>
                    <div className="grid flex-1 grid-cols-10 gap-1">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <span
                          key={i}
                          className="h-4 rounded-[1px] border border-[#252525]"
                          style={{
                            backgroundColor: row.active.includes(i) ? row.c : "#141414",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t-2 border-[#202020] pt-3 font-mono text-[9.5px] text-[#7F7F7F]">
                <span>INPUT / DOCUMENTS</span>
                <span>OUTPUT / PIPELINE</span>
              </div>
            </div>
          </div>

          <div className="mt-14 flex items-center justify-between font-mono text-[10px] font-bold tracking-[1.2px] text-[#8F8F8F]">
            <span>RETRIVEOS / FEATURES</span>
            <span className="text-[#FFE600]">{features.length} CAPABILITY GROUPS</span>
          </div>
        </section>

        <div className="px-6 lg:px-[104px]">
          {features.map((feat, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <BrutalReveal key={feat.eyebrow}>
                <section className="grid items-center gap-10 border-b-2 border-[#202020] py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
                  <div className={reversed ? "lg:order-2" : ""}>
                    <Eyebrow>{feat.eyebrow}</Eyebrow>
                    <h2 className="mt-3 text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#F4F4F4] sm:text-[36px]">
                      {feat.title}
                    </h2>
                    <p className="mt-4 text-[15px] leading-[1.6] text-[#B0B0B0]">
                      {feat.description}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {feat.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2.5 text-[13.5px] text-[#D0D0D0]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#FFE600] text-[#080808]">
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

        <section className="px-6 py-24 text-center lg:px-[104px]">
          <div className="mx-auto max-w-[820px] rounded-[2px] border-2 border-[#FFE600] bg-[#0F0F0F] p-12 shadow-[8px_8px_0px_#FFE600]">
            <Eyebrow>NEXT / GET STARTED</Eyebrow>
            <h2 className="mx-auto mt-4 max-w-[640px] text-[34px] font-bold leading-[1.06] tracking-[-0.035em] text-[#F4F4F4] sm:text-[48px]">
              Build your first optimized RAG pipeline.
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

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Cpu,
  FileSearch,
  Gauge,
  GitBranch,
  Layers,
  Rocket,
  Search,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";
import { Eyebrow, LinkButton } from "@/components/ui/primitives";
import { ScrollProgress } from "@/components/aceternity/ScrollProgress";
import { Spotlight } from "@/components/aceternity/Spotlight";
import { BackgroundBeams } from "@/components/aceternity/BackgroundBeams";
import { FlipWords } from "@/components/aceternity/FlipWords";
import { InfiniteMarquee } from "@/components/aceternity/InfiniteMarquee";
import { TracingBeam } from "@/components/aceternity/TracingBeam";
import { BrutalReveal } from "@/components/aceternity/MotionPrimitives";
import { SectionBgVideo } from "@/components/aceternity/SectionBgVideo";
import { IsometricSchematic } from "@/components/aceternity/IsometricSchematic";
import { WorkspacePreview } from "@/components/aceternity/WorkspacePreview";

const capabilities = [
  {
    index: "01",
    title: "Build",
    tag: "AUTO-DAG",
    description:
      "Automatically engineer validated RAG architectures tailored to your corpus structure and constraints.",
    icon: Box,
  },
  {
    index: "02",
    title: "Evaluate",
    tag: "IR METRICS",
    description:
      "Measure Recall@K, Precision@K, MRR, NDCG and answer grounding before anything reaches users.",
    icon: Gauge,
  },
  {
    index: "03",
    title: "Optimize",
    tag: "A/B LAB",
    description:
      "Run controlled experiments across chunking, top-K, hybrid alpha, and rerankers to pick winners.",
    icon: SlidersHorizontal,
  },
  {
    index: "04",
    title: "Deploy",
    tag: "LIVE API",
    description:
      "Ship hosted chatbots and rate-limited REST endpoints with immutable versioning and rollback.",
    icon: Rocket,
  },
];

const workflowSteps = [
  {
    index: "01",
    title: "Upload Documents",
    description: "Add PDF, DOCX, TXT, MD, or CSV files with SHA-256 deduplication and diff tracking.",
    href: "/how-it-works#ingestion",
    external: false,
  },
  {
    index: "02",
    title: "Analyze Data",
    description: "Identify headings, tables, fenced code blocks, FAQs, lists, and metadata complexity.",
    href: "/how-it-works#analysis",
    external: false,
  },
  {
    index: "03",
    title: "Engineer Pipeline",
    description: "Assemble chunking, embedding models, namespaces, and hybrid retrieval around your data.",
    href: "/how-it-works#generation",
    external: false,
  },
  {
    index: "04",
    title: "Optimize Performance",
    description: "Benchmark candidate configurations head-to-head on auto-generated eval datasets.",
    href: "/how-it-works#optimization",
    external: false,
  },
  {
    index: "05",
    title: "Deploy",
    description: "Publish a hosted chatbot or call the pipeline through an authenticated API endpoint.",
    href: "/how-it-works#deployment",
    external: true,
  },
];

const agents = [
  {
    code: "A01",
    title: "Document\nAnalyzer",
    description: "Profiles structure, content types, and metadata.",
    icon: FileSearch,
    accent: "#FFE600",
  },
  {
    code: "A02",
    title: "Chunking\nAgent",
    description: "Splits content at meaningful boundaries.",
    icon: Layers,
    accent: "#F4F4F4",
  },
  {
    code: "A03",
    title: "Embedding\nSelector",
    description: "Selects embedding config and vector dimensions.",
    icon: GitBranch,
    accent: "#39FF88",
  },
  {
    code: "A04",
    title: "Retrieval\nOptimizer",
    description: "Tests ranking, hybrid search, and top-K settings.",
    icon: Search,
    accent: "#FFE600",
  },
  {
    code: "A05",
    title: "Evaluation\nAgent",
    description: "Scores retrieval quality and answer grounding.",
    icon: Cpu,
    accent: "#39FF88",
  },
];

const marqueeItems = [
  "AUTONOMOUS RAG ENGINEERING",
  "8 CHUNKING STRATEGIES",
  "HYBRID DENSE + BM25",
  "PINECONE NAMESPACES",
  "GROQ INFERENCE",
  "DETERMINISTIC IR EVALS",
  "ZERO-CONFIG DEPLOY",
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F4F4F4]">
      <ScrollProgress />
      <PublicNavbar />

      <main>
        {/* HERO SECTION with Spotlight, BackgroundBeams & Isometric Schematic */}
        <Spotlight className="brutal-grid-bg border-b-2 border-[#292929]">
          <BackgroundBeams />
          <section
            id="product"
            className="mx-auto max-w-[1440px] px-6 pt-12 pb-16 lg:px-[104px] lg:pt-[72px] lg:pb-[84px]"
          >
            <div className="grid items-center gap-12 lg:grid-cols-[1.18fr_1fr] lg:gap-[48px]">
              {/* Left Copy & Clicky CTAs */}
              <div className="flex flex-col items-start gap-6">
                <div className="inline-flex items-center gap-2.5 rounded-[2px] border-2 border-[#39FF88]/80 bg-[#0D1610] px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.1em] text-[#39FF88] shadow-[3px_3px_0px_#080808]">
                  <span className="h-2 w-2 bg-[#39FF88] animate-pulse" />
                  <span>AUTONOMOUS RAG ENGINEERING // V2</span>
                </div>

                <h1 className="max-w-[680px] text-[44px] font-bold leading-[1.02] tracking-[-0.045em] text-[#F4F4F4] sm:text-[62px] lg:text-[74px]">
                  Your Data. Our RAG.{" "}
                  <span className="block mt-2">
                    Engineered{" "}
                    <FlipWords
                      words={["Autonomously.", "With Evals.", "Zero Config.", "At Scale."]}
                      duration={2500}
                    />
                  </span>
                </h1>

                <p className="max-w-[540px] text-[16px] leading-[1.6] text-[#BDBDBD] sm:text-[18px]">
                  Build, evaluate, optimize, and deploy production-ready RAG pipelines
                  without hand-tuning chunk sizes, embeddings, or rerankers.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <LinkButton href="/signup" size="lg" arrow>
                    Get Started
                  </LinkButton>
                  <LinkButton href="/features" variant="secondary" size="lg" arrow>
                    Explore Features
                  </LinkButton>
                </div>

                {/* Brutalist Spec Strip */}
                <div className="mt-4 grid w-full max-w-[540px] grid-cols-3 border-2 border-[#303030] bg-[#0B0B0B] shadow-[4px_4px_0px_#1A1A1A]">
                  {[
                    { k: "STRATEGIES", v: "8 ENGINES", c: "#FFE600" },
                    { k: "SPECIALISTS", v: "5+ AGENTS", c: "#39FF88" },
                    { k: "DEPLOYMENT", v: "1-CLICK API", c: "#F4F4F4" },
                  ].map((stat, i) => (
                    <div
                      key={stat.k}
                      className={`p-3 ${i !== 2 ? "border-r-2 border-[#252525]" : ""}`}
                    >
                      <div className="font-mono text-[9.5px] font-semibold tracking-[0.08em] text-[#7F7F7F]">
                        {stat.k}
                      </div>
                      <div
                        className="mt-1 font-mono text-[13px] font-bold sm:text-[14px]"
                        style={{ color: stat.c }}
                      >
                        {stat.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Interactive Isometric Pipeline Schematic */}
              <div className="w-full">
                <IsometricSchematic />
              </div>
            </div>
          </section>
        </Spotlight>

        {/* Brutalist Electric Yellow Marquee Strip */}
        <InfiniteMarquee items={marqueeItems} variant="yellow" />

        <div className="mx-auto max-w-[1440px]">
          {/* 01 / THE PLATFORM */}
          <section className="px-6 py-20 lg:px-[104px] lg:py-[96px]">
            <BrutalReveal>
              <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr] lg:gap-[56px]">
                <div className="pt-2">
                  <Eyebrow>01 / THE PLATFORM</Eyebrow>
                </div>
                <div className="flex max-w-[780px] flex-col gap-5">
                  <h2 className="text-[34px] font-bold leading-[1.06] tracking-[-0.035em] text-[#F4F4F4] sm:text-[46px] lg:text-[50px]">
                    RAG engineering,{" "}
                    <span className="highlighter-mark">without</span> the
                    engineering overhead.
                  </h2>
                  <p className="text-[16px] leading-[1.65] text-[#B0B0B0] sm:text-[17px]">
                    RetriveOs turns raw documents into optimized retrieval systems. It
                    analyzes your content, assembles a schema-validated pipeline around
                    it, and benchmarks configurations with measurable IR metrics before
                    you ship to production.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-2 font-mono text-[11px] font-bold">
                    {["PDF / DOCX / MD / CSV", "PINECONE + GROQ", "MOCK MODE READY"].map((pill) => (
                      <span
                        key={pill}
                        className="rounded-[2px] border-2 border-[#353535] bg-[#111111] px-2.5 py-1 text-[#D6D6D6]"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </BrutalReveal>
          </section>

          {/* 02 / CAPABILITIES */}
          <section className="border-t-2 border-[#262626] px-6 py-20 lg:px-[104px] lg:py-[96px]">
            <BrutalReveal>
              <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="flex flex-col gap-3">
                  <Eyebrow>02 / CAPABILITIES</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#F4F4F4] sm:text-[44px]">
                    From build to deployment.
                  </h2>
                </div>
                <p className="max-w-[360px] font-mono text-[12px] text-[#9A9A9A]">
                  HOVER ANY MODULE TO INSPECT. EVERY STAGE IS VERSIONED &amp; DETERMINISTIC.
                </p>
              </div>
            </BrutalReveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {capabilities.map(({ index, title, tag, description, icon: Icon }, i) => (
                <BrutalReveal key={index} delay={i * 0.06}>
                  <article className="group flex h-full min-h-[230px] flex-col justify-between rounded-[2px] border-2 border-[#303030] bg-[#0F0F0F] p-5 brutal-card-hover">
                    <div className="flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border-2 border-[#353535] bg-[#161616] text-[#FFE600] transition-colors group-hover:border-[#FFE600] group-hover:bg-[#FFE600] group-hover:text-[#080808]">
                        <Icon size={20} strokeWidth={2} />
                      </div>
                      <span className="font-mono text-[11px] font-bold tracking-[1px] text-[#8F8F8F] group-hover:text-[#FFE600]">
                        {index}
                      </span>
                    </div>
                    <div className="mt-6 flex flex-col gap-2">
                      <span className="w-fit rounded-[2px] border border-[#2E2E2E] bg-[#161616] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#39FF88]">
                        {tag}
                      </span>
                      <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#F4F4F4]">
                        {title}
                      </h3>
                      <p className="text-[14px] leading-[1.5] text-[#A2A2A2]">
                        {description}
                      </p>
                    </div>
                  </article>
                </BrutalReveal>
              ))}
            </div>
          </section>

          {/* 03 / HOW IT WORKS with Aceternity TracingBeam */}
          <section className="border-t-2 border-[#262626] px-6 py-20 lg:px-[104px] lg:py-[96px]">
            <div className="grid gap-12 lg:grid-cols-[380px_1fr] lg:gap-[64px]">
              <BrutalReveal>
                <div className="flex flex-col gap-4 lg:sticky lg:top-28">
                  <Eyebrow>03 / HOW IT WORKS</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#F4F4F4] sm:text-[44px]">
                    From documents to production.
                  </h2>
                  <p className="max-w-[330px] text-[16px] leading-[1.55] text-[#A2A2A2]">
                    One disciplined engineering loop, from the very first upload to a
                    live authenticated API.
                  </p>
                  <div className="pt-2">
                    <LinkButton href="/how-it-works" variant="secondary" size="md" arrow>
                      Read Full Spec
                    </LinkButton>
                  </div>
                </div>
              </BrutalReveal>

              <TracingBeam>
                <div className="space-y-4">
                  {workflowSteps.map((step, i) => (
                    <BrutalReveal key={step.index} delay={i * 0.05}>
                      <Link
                        href={step.href}
                        className="group flex items-center gap-5 rounded-[2px] border-2 border-[#2E2E2E] bg-[#0F0F0F] p-5 brutal-card-hover"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 border-[#353535] bg-[#161616] font-mono text-[13px] font-bold text-[#FFE600] group-hover:border-[#FFE600] group-hover:bg-[#FFE600] group-hover:text-[#080808]">
                          {step.index}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[19px] font-bold tracking-[-0.02em] text-[#F4F4F4] group-hover:text-[#FFE600]">
                            {step.title}
                          </h3>
                          <p className="mt-1 text-[14px] leading-[1.5] text-[#A2A2A2]">
                            {step.description}
                          </p>
                        </div>
                        <span className="shrink-0 text-[#8F8F8F] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#FFE600]">
                          {step.external ? (
                            <ArrowUpRight size={19} strokeWidth={2.4} />
                          ) : (
                            <ArrowRight size={19} strokeWidth={2.4} />
                          )}
                        </span>
                      </Link>
                    </BrutalReveal>
                  ))}
                </div>
              </TracingBeam>
            </div>
          </section>

          {/* 04 / AUTONOMOUS AGENTS */}
          <section className="border-t-2 border-[#262626] px-6 py-20 lg:px-[104px] lg:py-[96px]">
            <BrutalReveal>
              <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="flex flex-col gap-3">
                  <Eyebrow>04 / AUTONOMOUS AGENTS</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#F4F4F4] sm:text-[44px]">
                    Specialists at every stage.
                  </h2>
                </div>
                <p className="max-w-[360px] text-[15px] leading-[1.55] text-[#A2A2A2]">
                  Dedicated agents propose, validate, and test the exact knobs that
                  shape your pipeline quality.
                </p>
              </div>
            </BrutalReveal>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {agents.map(({ code, title, description, icon: Icon, accent }, i) => (
                <BrutalReveal key={code} delay={i * 0.05}>
                  <article className="flex h-full min-h-[215px] flex-col justify-between rounded-[2px] border-2 border-[#2E2E2E] bg-[#0D0D0D] p-5 brutal-card-hover">
                    <div className="flex items-center justify-between">
                      <Icon size={20} strokeWidth={2} className="text-[#F4F4F4]" />
                      <span
                        className="rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#080808]"
                        style={{ backgroundColor: accent }}
                      >
                        {code}
                      </span>
                    </div>
                    <div className="mt-6">
                      <h3 className="whitespace-pre-line text-[20px] font-bold leading-[1.15] tracking-[-0.025em] text-[#F4F4F4]">
                        {title}
                      </h3>
                      <p className="mt-2.5 text-[13px] leading-[1.5] text-[#A2A2A2]">
                        {description}
                      </p>
                    </div>
                  </article>
                </BrutalReveal>
              ))}
            </div>
          </section>

          {/* 05 / INTERACTIVE WORKSPACE PREVIEW */}
          <section className="border-t-2 border-[#262626] px-6 py-20 lg:px-[104px] lg:py-[96px]">
            <BrutalReveal>
              <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="flex flex-col gap-3">
                  <Eyebrow>05 / PRODUCT PREVIEW</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#F4F4F4] sm:text-[44px]">
                    Inside the workspace.
                  </h2>
                </div>
                <p className="max-w-[350px] text-[15px] leading-[1.55] text-[#A2A2A2]">
                  Click the tabs below to inspect pipelines, experiment benchmarks,
                  and live agent traces.
                </p>
              </div>
              <WorkspacePreview />
            </BrutalReveal>
          </section>
        </div>

        {/* Secondary Dark Marquee */}
        <InfiniteMarquee
          variant="dark"
          items={[
            "NO MORE BLIND CHUNKING",
            "SCHEMA-VALIDATED PIPELINES",
            "SHA-256 DIFF REUSE",
            "HOSTED CHATBOT URLS",
            "RATE-LIMITED REST API",
          ]}
        />

        {/* 06 / GET STARTED CTA — Full-bleed background reel (no box) */}
        <section
          id="promo"
          className="relative flex min-h-[600px] scroll-mt-24 items-center overflow-hidden border-t-2 border-[#262626] px-6 py-28 lg:min-h-[680px] lg:px-[104px] lg:py-36"
        >
          <SectionBgVideo />
          <div className="relative z-10 mx-auto max-w-[820px] text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-[2px] border border-[#353535] bg-[#080808]/80 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#39FF88] backdrop-blur-sm">
              <Terminal size={12} />
              <span>06 / GET STARTED</span>
            </div>
            <h2 className="mx-auto mt-6 max-w-[700px] text-[38px] font-bold leading-[1.03] tracking-[-0.04em] text-[#F4F4F4] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-[58px]">
              Build your first{" "}
              <span className="highlighter-mark">optimized</span> RAG pipeline.
            </h2>
            <p className="mx-auto mt-5 max-w-[540px] text-[15.5px] leading-[1.6] text-[#D6D6D6] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              Runs out of the box in local mock mode, or plug in your Groq &amp;
              Pinecone keys to go straight to production.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3.5">
              <LinkButton href="/signup" size="lg" arrow>
                Launch Workspace
              </LinkButton>
              <LinkButton href="/docs" variant="secondary" size="lg" arrow>
                Read Docs
              </LinkButton>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

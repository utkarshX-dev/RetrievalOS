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
    accent: "#2563EB",
  },
  {
    code: "A02",
    title: "Chunking\nAgent",
    description: "Splits content at meaningful boundaries.",
    icon: Layers,
    accent: "#FFFFFF",
  },
  {
    code: "A03",
    title: "Embedding\nSelector",
    description: "Selects embedding config and vector dimensions.",
    icon: GitBranch,
    accent: "#A3E635",
  },
  {
    code: "A04",
    title: "Retrieval\nOptimizer",
    description: "Tests ranking, hybrid search, and top-K settings.",
    icon: Search,
    accent: "#2563EB",
  },
  {
    code: "A05",
    title: "Evaluation\nAgent",
    description: "Scores retrieval quality and answer grounding.",
    icon: Cpu,
    accent: "#2563EB",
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
    <div className="min-h-screen bg-[#080B12] text-white">
      <ScrollProgress />
      <PublicNavbar />

      <main>
        {/* HERO SECTION with Spotlight, BackgroundBeams & Isometric Schematic */}
        <Spotlight className="brutal-grid-bg border-b border-[#1E293B]">
          <BackgroundBeams />
          <section
            id="product"
            className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20"
          >
            <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
              {/* Left Copy & Clicky CTAs */}
              <div className="flex flex-col items-start gap-7">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1E293B] bg-[#111827]/80 px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] text-[#CBD5E1] shadow-[0_8px_24px_rgba(0,0,0,0.2)] backdrop-blur">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#A3E635] shadow-[0_0_10px_#A3E635]" />
                  <span>RETRIEVAL ENGINEERING, AUTOMATED</span>
                </div>

                <h1 className="max-w-[720px] text-[46px] font-semibold leading-[1.02] tracking-[-0.055em] text-white sm:text-[60px] lg:text-[68px]">
                  Your Data. Our RAG.{" "}
                  <span className="block mt-2">
                    Engineered{" "}
                    <FlipWords
                      words={["Autonomously.", "With Evals.", "Zero Config.", "At Scale."]}
                      duration={2500}
                    />
                  </span>
                </h1>

                <p className="max-w-[560px] text-[16px] leading-[1.7] text-[#94A3B8] sm:text-[18px]">
                  Build, evaluate, optimize, and deploy production-ready RAG pipelines
                  without hand-tuning chunk sizes, embeddings, or rerankers.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <LinkButton href="/signup" size="lg" arrow>
                    Get Started
                  </LinkButton>
                  <LinkButton href="/features" variant="secondary" size="lg" arrow>
                    Explore Features
                  </LinkButton>
                </div>

                <div className="mt-3 grid w-full max-w-[560px] grid-cols-3 overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111827]/75 shadow-[0_18px_42px_rgba(0,0,0,0.2)] backdrop-blur">
                  {[
                    { k: "STRATEGIES", v: "8 ENGINES", c: "#60A5FA" },
                    { k: "SPECIALISTS", v: "5+ AGENTS", c: "#A3E635" },
                    { k: "DEPLOYMENT", v: "1-CLICK API", c: "#FFFFFF" },
                  ].map((stat, i) => (
                    <div
                      key={stat.k}
                      className={`p-3.5 sm:p-4 ${i !== 2 ? "border-r border-[#1E293B]" : ""}`}
                    >
                      <div className="font-mono text-[9.5px] font-semibold tracking-[0.08em] text-[#64748B]">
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

        {/* Capability marquee */}
        <InfiniteMarquee items={marqueeItems} variant="blue" />

        <div className="mx-auto max-w-7xl">
          {/* 01 / THE PLATFORM */}
          <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <BrutalReveal>
              <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr] lg:gap-[56px]">
                <div className="pt-2">
                  <Eyebrow>01 / THE PLATFORM</Eyebrow>
                </div>
                <div className="flex max-w-[780px] flex-col gap-5">
                  <h2 className="text-[34px] font-bold leading-[1.06] tracking-[-0.035em] text-[#FFFFFF] sm:text-[46px] lg:text-[50px]">
                    RAG engineering,{" "}
                    <span className="highlighter-mark">without</span> the
                    engineering overhead.
                  </h2>
                  <p className="text-[16px] leading-[1.65] text-[#94A3B8] sm:text-[17px]">
                    RetriveOs turns raw documents into optimized retrieval systems. It
                    analyzes your content, assembles a schema-validated pipeline around
                    it, and benchmarks configurations with measurable IR metrics before
                    you ship to production.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-2 font-mono text-[11px] font-bold">
                    {["PDF / DOCX / MD / CSV", "PINECONE + GROQ", "MOCK MODE READY"].map((pill) => (
                      <span
                        key={pill}
                        className="rounded-full border border-[#1E293B] bg-[#111827] px-3 py-1.5 text-[11px] font-medium text-[#CBD5E1]"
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
          <section className="border-t border-[#1E293B] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <BrutalReveal>
              <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="flex flex-col gap-3">
                  <Eyebrow>02 / CAPABILITIES</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#FFFFFF] sm:text-[44px]">
                    From build to deployment.
                  </h2>
                </div>
                <p className="max-w-[360px] font-mono text-[12px] text-[#94A3B8]">
                  HOVER ANY MODULE TO INSPECT. EVERY STAGE IS VERSIONED &amp; DETERMINISTIC.
                </p>
              </div>
            </BrutalReveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {capabilities.map(({ index, title, tag, description, icon: Icon }, i) => (
                <BrutalReveal key={index} delay={i * 0.06}>
                  <article className="group flex h-full min-h-[230px] flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-5 brutal-card-hover">
                    <div className="flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B]/70 text-[#60A5FA] transition-all group-hover:border-[#2563EB]/50 group-hover:bg-[#2563EB]/15 group-hover:text-white">
                        <Icon size={20} strokeWidth={2} />
                      </div>
                      <span className="font-mono text-[11px] font-bold tracking-[1px] text-[#94A3B8] group-hover:text-[#2563EB]">
                        {index}
                      </span>
                    </div>
                    <div className="mt-6 flex flex-col gap-2">
                      <span className="w-fit rounded-full border border-[#2563EB]/25 bg-[#2563EB]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#93C5FD]">
                        {tag}
                      </span>
                      <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
                        {title}
                      </h3>
                      <p className="text-[14px] leading-[1.5] text-[#94A3B8]">
                        {description}
                      </p>
                    </div>
                  </article>
                </BrutalReveal>
              ))}
            </div>
          </section>

          {/* 03 / HOW IT WORKS with Aceternity TracingBeam */}
          <section className="border-t border-[#1E293B] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-[380px_1fr] lg:gap-[64px]">
              <BrutalReveal>
                <div className="flex flex-col gap-4 lg:sticky lg:top-28">
                  <Eyebrow>03 / HOW IT WORKS</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#FFFFFF] sm:text-[44px]">
                    From documents to production.
                  </h2>
                  <p className="max-w-[330px] text-[16px] leading-[1.55] text-[#94A3B8]">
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
                        className="group flex items-center gap-5 rounded-2xl border border-[#1E293B] bg-[#111827] p-5 brutal-card-hover"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B]/70 font-mono text-[13px] font-semibold text-[#60A5FA] transition-colors group-hover:border-[#2563EB]/50 group-hover:bg-[#2563EB]/15 group-hover:text-white">
                          {step.index}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[19px] font-bold tracking-[-0.02em] text-[#FFFFFF] group-hover:text-[#2563EB]">
                            {step.title}
                          </h3>
                          <p className="mt-1 text-[14px] leading-[1.5] text-[#94A3B8]">
                            {step.description}
                          </p>
                        </div>
                        <span className="shrink-0 text-[#94A3B8] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#2563EB]">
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
          <section className="border-t border-[#1E293B] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <BrutalReveal>
              <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="flex flex-col gap-3">
                  <Eyebrow>04 / AUTONOMOUS AGENTS</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#FFFFFF] sm:text-[44px]">
                    Specialists at every stage.
                  </h2>
                </div>
                <p className="max-w-[360px] text-[15px] leading-[1.55] text-[#94A3B8]">
                  Dedicated agents propose, validate, and test the exact knobs that
                  shape your pipeline quality.
                </p>
              </div>
            </BrutalReveal>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {agents.map(({ code, title, description, icon: Icon, accent }, i) => (
                <BrutalReveal key={code} delay={i * 0.05}>
                  <article className="flex h-full min-h-[215px] flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-5 brutal-card-hover">
                    <div className="flex items-center justify-between">
                      <Icon size={20} strokeWidth={2} className="text-[#FFFFFF]" />
                      <span
                        className="rounded-md px-2 py-1 font-mono text-[10px] font-bold text-[#080B12]"
                        style={{ backgroundColor: accent }}
                      >
                        {code}
                      </span>
                    </div>
                    <div className="mt-6">
                      <h3 className="whitespace-pre-line text-[20px] font-bold leading-[1.15] tracking-[-0.025em] text-[#FFFFFF]">
                        {title}
                      </h3>
                      <p className="mt-2.5 text-[13px] leading-[1.5] text-[#94A3B8]">
                        {description}
                      </p>
                    </div>
                  </article>
                </BrutalReveal>
              ))}
            </div>
          </section>

          {/* 05 / INTERACTIVE WORKSPACE PREVIEW */}
          <section className="border-t border-[#1E293B] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <BrutalReveal>
              <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="flex flex-col gap-3">
                  <Eyebrow>05 / PRODUCT PREVIEW</Eyebrow>
                  <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-[#FFFFFF] sm:text-[44px]">
                    Inside the workspace.
                  </h2>
                </div>
                <p className="max-w-[350px] text-[15px] leading-[1.55] text-[#94A3B8]">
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
          className="relative flex min-h-[560px] scroll-mt-24 items-center overflow-hidden border-t border-[#1E293B] px-4 py-24 sm:px-6 lg:min-h-[620px] lg:px-8 lg:py-32"
        >
          <SectionBgVideo />
          <div className="relative z-10 mx-auto max-w-[820px] text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#111827]/75 px-3.5 py-2 text-[11px] font-semibold tracking-wide text-[#CBD5E1] backdrop-blur">
              <Terminal size={12} />
              <span>06 / GET STARTED</span>
            </div>
            <h2 className="mx-auto mt-6 max-w-[700px] text-[38px] font-bold leading-[1.03] tracking-[-0.04em] text-[#FFFFFF] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-[58px]">
              Build your first{" "}
              <span className="highlighter-mark">optimized</span> RAG pipeline.
            </h2>
            <p className="mx-auto mt-5 max-w-[540px] text-[15.5px] leading-[1.6] text-[#CBD5E1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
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

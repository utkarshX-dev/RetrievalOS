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
  LayoutGrid,
  Rocket,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";
import { LinkButton } from "@/components/ui/primitives";
import { BrandMark } from "@/components/ui/Brand";

function IsometricSchematic() {
  const dots: Array<{ cx: number; cy: number }> = [];
  for (let row = 0; row < 21; row++) {
    for (let col = 0; col < 31; col++) {
      dots.push({ cx: 14 + col * 16, cy: 15 + row * 16 });
    }
  }

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[8px] border border-[#282828] bg-[#0B0B0B]">
      <div className="flex h-[45px] items-center justify-between border-b border-[#252525] px-[19px] font-mono text-[10px] leading-[13px] tracking-[1.2px]">
        <span className="text-[#A2A2A2]">SYSTEM / PIPELINE</span>
        <span className="text-[#858585]">FIG. 01</span>
      </div>

      <div className="relative w-full bg-[#0B0B0B]">
        <svg
          viewBox="0 0 511 344"
          className="h-auto w-full block"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Isometric RAG retrieval architecture diagram"
        >
          {/* Subtle dot grid */}
          {dots.map((d, idx) => (
            <circle key={idx} cx={d.cx} cy={d.cy} r="0.8" fill="#292929" />
          ))}

          {/* Outer dashed guide route */}
          <path
            d="M29 84 H80 L118 112 M480 132 H428 L392 158 M29 306 H125 L165 268"
            stroke="#545454"
            strokeWidth="1"
            strokeDasharray="3 3"
            fill="none"
          />
          <circle cx="29" cy="84" r="2.6" fill="#A6A6A6" />
          <circle cx="480" cy="132" r="2.6" fill="#A6A6A6" />
          <circle cx="29" cy="306" r="2.6" fill="#A6A6A6" />

          {/* Vertical dashed connectors between isometric planes */}
          <line x1="255" y1="80" x2="255" y2="174" stroke="#767676" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="391" y1="140" x2="391" y2="234" stroke="#767676" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="119" y1="140" x2="119" y2="234" stroke="#767676" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="255" y1="200" x2="255" y2="294" stroke="#767676" strokeWidth="1" strokeDasharray="3 3" />

          {/* Plane 3 — Bottom (Deploy / Index) */}
          <g>
            <polygon
              points="255,174 391,234 255,294 119,234"
              fill="#101010"
              stroke="#424242"
              strokeWidth="1"
            />
            <line x1="138" y1="226" x2="274" y2="286" stroke="#353535" strokeWidth="0.7" />
            <line x1="158" y1="217" x2="294" y2="277" stroke="#353535" strokeWidth="0.7" />
            <line x1="178" y1="208" x2="314" y2="268" stroke="#353535" strokeWidth="0.7" />
            <line x1="198" y1="199" x2="334" y2="259" stroke="#353535" strokeWidth="0.7" />
            <line x1="218" y1="190" x2="354" y2="250" stroke="#353535" strokeWidth="0.7" />
            <line x1="238" y1="181" x2="374" y2="241" stroke="#353535" strokeWidth="0.7" />
            <line x1="372" y1="226" x2="236" y2="286" stroke="#353535" strokeWidth="0.7" />
            <line x1="352" y1="217" x2="216" y2="277" stroke="#353535" strokeWidth="0.7" />
            <line x1="332" y1="208" x2="196" y2="268" stroke="#353535" strokeWidth="0.7" />
            <line x1="312" y1="199" x2="176" y2="259" stroke="#353535" strokeWidth="0.7" />
            <line x1="292" y1="190" x2="156" y2="250" stroke="#353535" strokeWidth="0.7" />
            <line x1="272" y1="181" x2="136" y2="241" stroke="#353535" strokeWidth="0.7" />
          </g>

          {/* Plane 2 — Middle (Engineer / Retrieve) */}
          <g>
            <polygon
              points="255,127 391,187 255,247 119,187"
              fill="#121212"
              stroke="#656565"
              strokeWidth="1"
            />
            <line x1="138" y1="179" x2="274" y2="239" stroke="#353535" strokeWidth="0.7" />
            <line x1="158" y1="170" x2="294" y2="230" stroke="#353535" strokeWidth="0.7" />
            <line x1="178" y1="161" x2="314" y2="221" stroke="#353535" strokeWidth="0.7" />
            <line x1="198" y1="152" x2="334" y2="212" stroke="#353535" strokeWidth="0.7" />
            <line x1="218" y1="143" x2="354" y2="203" stroke="#353535" strokeWidth="0.7" />
            <line x1="238" y1="134" x2="374" y2="194" stroke="#353535" strokeWidth="0.7" />
            <line x1="372" y1="179" x2="236" y2="239" stroke="#353535" strokeWidth="0.7" />
            <line x1="352" y1="170" x2="216" y2="230" stroke="#353535" strokeWidth="0.7" />
            <line x1="332" y1="161" x2="196" y2="221" stroke="#353535" strokeWidth="0.7" />
            <line x1="312" y1="152" x2="176" y2="212" stroke="#353535" strokeWidth="0.7" />
            <line x1="292" y1="143" x2="156" y2="203" stroke="#353535" strokeWidth="0.7" />
            <line x1="272" y1="134" x2="136" y2="194" stroke="#353535" strokeWidth="0.7" />
          </g>

          {/* Plane 1 — Top (Ingest / Analyze) */}
          <g>
            <polygon
              points="255,80 391,140 255,200 119,140"
              fill="#161616"
              stroke="#A0A0A0"
              strokeWidth="1"
            />
            <line x1="138" y1="132" x2="274" y2="192" stroke="#444444" strokeWidth="0.7" />
            <line x1="158" y1="123" x2="294" y2="183" stroke="#444444" strokeWidth="0.7" />
            <line x1="178" y1="114" x2="314" y2="174" stroke="#444444" strokeWidth="0.7" />
            <line x1="198" y1="105" x2="334" y2="165" stroke="#444444" strokeWidth="0.7" />
            <line x1="218" y1="96" x2="354" y2="156" stroke="#444444" strokeWidth="0.7" />
            <line x1="238" y1="87" x2="374" y2="147" stroke="#444444" strokeWidth="0.7" />
            <line x1="372" y1="132" x2="236" y2="192" stroke="#444444" strokeWidth="0.7" />
            <line x1="352" y1="123" x2="216" y2="183" stroke="#444444" strokeWidth="0.7" />
            <line x1="332" y1="114" x2="196" y2="174" stroke="#444444" strokeWidth="0.7" />
            <line x1="312" y1="105" x2="176" y2="165" stroke="#444444" strokeWidth="0.7" />
            <line x1="292" y1="96" x2="156" y2="156" stroke="#444444" strokeWidth="0.7" />
            <line x1="272" y1="87" x2="136" y2="147" stroke="#444444" strokeWidth="0.7" />
          </g>

          {/* Active retrieval signal path */}
          <polyline
            points="177,131 216,149 275,123 333,149 352,140"
            fill="none"
            stroke="#F4F4F4"
            strokeWidth="1.9"
          />
          <circle cx="177" cy="131" r="3.4" fill="#F4F4F4" />
          <circle cx="216" cy="149" r="3.4" fill="#F4F4F4" />
          <circle cx="275" cy="123" r="3.4" fill="#F4F4F4" />
          <circle cx="333" cy="149" r="3.4" fill="#F4F4F4" />
          <circle cx="352" cy="140" r="3.4" fill="#F4F4F4" />
        </svg>
      </div>

      <div className="flex h-[43px] items-center justify-between border-t border-[#252525] px-[19px] font-mono text-[10px] leading-[13px] tracking-[0.65px] text-[#A2A2A2]">
        <span>01&nbsp;&nbsp;INGEST</span>
        <span>02&nbsp;&nbsp;ENGINEER</span>
        <span>03&nbsp;&nbsp;DEPLOY</span>
      </div>
    </div>
  );
}

const capabilities = [
  {
    index: "01",
    title: "Build",
    description: "Automatically engineer RAG architectures.",
    icon: Box,
  },
  {
    index: "02",
    title: "Evaluate",
    description: "Measure retrieval and answer quality.",
    icon: Gauge,
  },
  {
    index: "03",
    title: "Optimize",
    description: "Discover better configurations through experiments.",
    icon: SlidersHorizontal,
  },
  {
    index: "04",
    title: "Deploy",
    description: "Launch hosted chatbots and APIs.",
    icon: Rocket,
  },
];

const workflowSteps = [
  {
    index: "01",
    title: "Upload Documents",
    description: "Add PDF, DOCX, TXT, MD, or CSV files to form your knowledge base.",
    href: "/how-it-works#ingestion",
    external: false,
  },
  {
    index: "02",
    title: "Analyze Data",
    description: "Identify structure, headings, tables, code blocks, and metadata.",
    href: "/how-it-works#analysis",
    external: false,
  },
  {
    index: "03",
    title: "Engineer Pipeline",
    description: "Assemble chunking, embeddings, namespaces, and retrieval for your data.",
    href: "/how-it-works#generation",
    external: false,
  },
  {
    index: "04",
    title: "Optimize Performance",
    description: "Run controlled experiments and compare retrieval and answer quality.",
    href: "/how-it-works#optimization",
    external: false,
  },
  {
    index: "05",
    title: "Deploy",
    description: "Publish a hosted chatbot or call the pipeline through an authenticated API.",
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
  },
  {
    code: "A02",
    title: "Chunking\nAgent",
    description: "Splits content at meaningful boundaries.",
    icon: Layers,
  },
  {
    code: "A03",
    title: "Embedding\nSelector",
    description: "Selects embedding config and vector dimensions.",
    icon: GitBranch,
  },
  {
    code: "A04",
    title: "Retrieval\nOptimizer",
    description: "Tests ranking, hybrid search, and top-K settings.",
    icon: Search,
  },
  {
    code: "A05",
    title: "Evaluation\nAgent",
    description: "Scores retrieval quality and answer grounding.",
    icon: Cpu,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F4F4F4]">
      <PublicNavbar />

      <main className="mx-auto max-w-[1440px]">
        {/* Hero */}
        <section
          id="product"
          className="px-6 pt-16 pb-9 lg:px-[120px] lg:pt-[98px] lg:pb-[37px]"
        >
          <div className="grid items-center gap-10 lg:grid-cols-[1.26fr_1fr] lg:gap-[38px]">
            <div className="flex flex-col items-start gap-[27px]">
              <div className="flex items-center gap-2.5">
                <span className="h-[6px] w-[6px] bg-[#F4F4F4]" aria-hidden="true" />
                <span className="font-mono text-[12px] leading-[16px] tracking-[1.65px] text-[#C2C2C2]">
                  AUTONOMOUS RAG ENGINEERING
                </span>
              </div>

              <h1 className="max-w-[616px] text-[46px] font-medium leading-[1.03] tracking-[-2.6px] text-[#F4F4F4] sm:text-[60px] lg:text-[70px] lg:leading-[72px] lg:tracking-[-4.4px]">
                Your Data. Your RAG. Engineered Autonomously.
              </h1>

              <p className="max-w-[495px] text-[16px] leading-[26px] text-[#A2A2A2] sm:text-[17px] sm:leading-[27px]">
                Build, evaluate, optimize and deploy production-ready RAG pipelines
                without manually configuring every component.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <LinkButton href="/signup" size="lg" arrow>
                  Get Started
                </LinkButton>
                <LinkButton href="/features" variant="secondary" size="lg" arrow>
                  Explore Features
                </LinkButton>
              </div>
            </div>

            <IsometricSchematic />
          </div>

          <div className="mt-14 flex items-center justify-between gap-4 font-mono text-[10px] leading-[13px] tracking-[1.2px] text-[#8D8D8D] lg:mt-[70px]">
            <span>RETRIVEOS / PLATFORM OVERVIEW</span>
            <span className="hidden sm:inline">FROM DOCUMENTS TO PRODUCTION</span>
          </div>
        </section>

        {/* 01 / THE PLATFORM */}
        <section className="px-6 pb-20 lg:px-[120px] lg:pb-[88px]">
          <div className="h-px w-full bg-[#262626]" />
          <div className="grid gap-6 pt-14 lg:grid-cols-[198px_1fr] lg:gap-[46px] lg:pt-[81px]">
            <div className="font-mono text-[11px] leading-[14px] tracking-[1.15px] text-[#A2A2A2]">
              01 / THE PLATFORM
            </div>
            <div className="flex max-w-[665px] flex-col gap-[23px]">
              <h2 className="text-[34px] font-medium leading-[1.1] tracking-[-1.8px] text-[#F4F4F4] sm:text-[44px] lg:text-[49px] lg:leading-[54px] lg:tracking-[-2.4px]">
                RAG engineering, without the engineering overhead.
              </h2>
              <p className="text-[16px] leading-[27px] text-[#A2A2A2] sm:text-[17px] sm:leading-[28px]">
                RetriveOs turns raw documents into optimized retrieval systems. It
                analyzes your content, assembles a pipeline around it, and tests
                configurations with measurable IR metrics before you deploy.
              </p>
            </div>
          </div>
        </section>

        {/* 02 / CAPABILITIES */}
        <section className="px-6 pb-20 lg:px-[120px] lg:pb-[98px]">
          <div className="h-px w-full bg-[#292929]" />
          <div className="pt-14 lg:pt-[63px]">
            <div className="mb-[30px] flex flex-col gap-4">
              <div className="font-mono text-[11px] leading-[15px] tracking-[1.15px] text-[#A2A2A2]">
                02 / CAPABILITIES
              </div>
              <h2 className="text-[32px] font-medium leading-[1.14] tracking-[-1.6px] text-[#F4F4F4] sm:text-[40px] lg:text-[44px] lg:leading-[50px] lg:tracking-[-2.2px]">
                From build to deployment.
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {capabilities.map(({ index, title, description, icon: Icon }) => (
                <article
                  key={index}
                  className="flex min-h-[201px] flex-col justify-between rounded-[6px] border border-[#292929] bg-[#0E0E0E] p-[21px] transition-colors hover:border-[#4A4A4A]"
                >
                  <div className="flex items-center justify-between">
                    <Icon size={22} strokeWidth={1.35} className="text-[#D6D6D6]" />
                    <span className="font-mono text-[11px] tracking-[1.15px] text-[#A2A2A2]">
                      {index}
                    </span>
                  </div>
                  <div className="flex flex-col gap-[7px]">
                    <h3 className="text-[22px] font-medium leading-[30px] tracking-[-0.5px] text-[#F4F4F4]">
                      {title}
                    </h3>
                    <p className="text-[14px] leading-[21px] text-[#A2A2A2]">
                      {description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 03 / HOW IT WORKS */}
        <section className="px-6 pb-20 lg:px-[120px] lg:pb-[102px]">
          <div className="h-px w-full bg-[#292929]" />
          <div className="grid gap-10 pt-14 lg:grid-cols-[370px_1fr] lg:gap-[46px] lg:pt-[75px]">
            <div className="flex flex-col gap-[19px]">
              <div className="font-mono text-[11px] leading-[15px] tracking-[1.15px] text-[#A2A2A2]">
                03 / HOW IT WORKS
              </div>
              <h2 className="text-[32px] font-medium leading-[1.11] tracking-[-1.6px] text-[#F4F4F4] sm:text-[40px] lg:text-[44px] lg:leading-[49px] lg:tracking-[-2.2px]">
                From documents to production.
              </h2>
              <p className="max-w-[310px] text-[16px] leading-[25px] text-[#A2A2A2]">
                One workflow, from the first upload to a live pipeline.
              </p>
            </div>

            <div className="border-t border-[#292929]">
              {workflowSteps.map((step) => (
                <Link
                  key={step.index}
                  href={step.href}
                  className="group flex items-center gap-5 border-b border-[#292929] py-[17px] transition-colors hover:bg-[#0D0D0D]"
                >
                  <span className="w-[45px] shrink-0 font-mono text-[12px] text-[#A2A2A2]">
                    {step.index}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[18px] font-medium leading-[24px] tracking-[-0.3px] text-[#F4F4F4]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-[21px] text-[#A2A2A2]">
                      {step.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-[#929292] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F4F4F4]">
                    {step.external ? <ArrowUpRight size={17} /> : <ArrowRight size={17} />}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 04 / AUTONOMOUS AGENTS */}
        <section className="px-6 pb-20 lg:px-[120px] lg:pb-[100px]">
          <div className="h-px w-full bg-[#292929]" />
          <div className="pt-14 lg:pt-[74px]">
            <div className="mb-[30px] flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="flex flex-col gap-4">
                <div className="font-mono text-[11px] leading-[15px] tracking-[1.15px] text-[#A2A2A2]">
                  04 / AUTONOMOUS AGENTS
                </div>
                <h2 className="text-[32px] font-medium leading-[1.14] tracking-[-1.6px] text-[#F4F4F4] sm:text-[40px] lg:text-[44px] lg:leading-[50px] lg:tracking-[-2.2px]">
                  Specialists at every stage.
                </h2>
              </div>
              <p className="max-w-[350px] text-[16px] leading-[24px] text-[#A2A2A2]">
                Specialized agents make the decisions that shape your pipeline,
                from document parsing to quality checks.
              </p>
            </div>

            <div className="grid divide-y divide-[#292929] overflow-hidden rounded-[6px] border border-[#292929] bg-[#0D0D0D] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
              {agents.map(({ code, title, description, icon: Icon }) => (
                <article
                  key={code}
                  className="flex min-h-[202px] flex-col gap-[15px] p-[20px_18px] transition-colors hover:bg-[#111111]"
                >
                  <div className="flex items-center justify-between">
                    <Icon size={20} strokeWidth={1.2} className="text-[#D6D6D6]" />
                    <span className="font-mono text-[11px] tracking-[1.15px] text-[#A2A2A2]">
                      {code}
                    </span>
                  </div>
                  <h3 className="whitespace-pre-line text-[20px] font-medium leading-[23px] tracking-[-0.45px] text-[#F4F4F4]">
                    {title}
                  </h3>
                  <p className="text-[13px] leading-[19px] text-[#A2A2A2]">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 05 / PRODUCT PREVIEW */}
        <section className="px-6 pb-20 lg:px-[120px] lg:pb-[100px]">
          <div className="h-px w-full bg-[#292929]" />
          <div className="pt-14 lg:pt-[76px]">
            <div className="mb-[29px] flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="flex flex-col gap-4">
                <div className="font-mono text-[11px] leading-[15px] tracking-[1.1px] text-[#A2A2A2]">
                  05 / PRODUCT PREVIEW
                </div>
                <h2 className="text-[32px] font-medium leading-[1.14] tracking-[-1.6px] text-[#F4F4F4] sm:text-[40px] lg:text-[44px] lg:leading-[50px] lg:tracking-[-2.2px]">
                  Inside the workspace.
                </h2>
              </div>
              <p className="max-w-[340px] text-[16px] leading-[24px] text-[#A2A2A2]">
                Inspect your pipeline, compare experiments, and deploy from one workspace.
              </p>
            </div>

            <div className="overflow-hidden rounded-[9px] border border-[#292929] bg-[#101010]">
              {/* Chrome bar */}
              <div className="flex h-[42px] items-center justify-between border-b border-[#292929] bg-[#141414] px-[18px]">
                <div className="flex items-center gap-[5px]">
                  <span className="h-[6px] w-[6px] bg-[#777777]" />
                  <span className="h-[6px] w-[6px] bg-[#555555]" />
                  <span className="h-[6px] w-[6px] bg-[#3F3F3F]" />
                </div>
                <span className="text-[11px] text-[#A2A2A2]">
                  RetriveOs / Pipeline workspace
                </span>
                <span className="font-mono text-[10px] tracking-[0.55px] text-[#A2A2A2]">
                  ILLUSTRATIVE VIEW
                </span>
              </div>

              <div className="grid lg:grid-cols-[210px_1fr]">
                {/* Sidebar preview */}
                <aside className="hidden border-r border-[#292929] bg-[#0D0D0D] p-[20px_15px] lg:block">
                  <div className="flex items-center gap-[7px]">
                    <BrandMark size={19} />
                    <span className="text-[16px] font-semibold tracking-[-0.45px] text-[#F4F4F4]">
                      RetriveOs
                    </span>
                  </div>
                  <div className="mt-5 flex flex-col gap-1 text-[12px]">
                    {[
                      { label: "Overview", active: true },
                      { label: "Documents", active: false },
                      { label: "Experiments", active: false },
                      { label: "Deployments", active: false },
                      { label: "Settings", active: false },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`flex h-8 items-center gap-2 rounded-[4px] px-2.5 ${
                          item.active
                            ? "bg-[#202020] text-[#F4F4F4]"
                            : "text-[#A2A2A2]"
                        }`}
                      >
                        <LayoutGrid size={13} className={item.active ? "text-[#E0E0E0]" : "text-[#777777]"} />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </aside>

                {/* Main preview canvas */}
                <div className="p-5 sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-[9.5px] tracking-[1px] text-[#777777]">
                        PIPELINES / KNOWLEDGE BASE
                      </div>
                      <h3 className="mt-1 text-[22px] font-medium tracking-[-0.5px] text-[#F4F4F4]">
                        Pipeline overview
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#353535] bg-[#161616] px-2.5 py-1 font-mono text-[9.5px] tracking-[0.7px] text-[#F4F4F4]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F4F4F4]" />
                      READY TO DEPLOY
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { label: "Retrieval recall", value: "92.4%", delta: "+7.2 pp vs. baseline" },
                      { label: "Answer relevance", value: "0.89", delta: "+0.06 vs. baseline" },
                      { label: "P95 latency", value: "284 ms", delta: "-38 ms vs. baseline" },
                    ].map((m) => (
                      <div key={m.label} className="rounded-[5px] border border-[#292929] bg-[#0B0B0B] p-3.5">
                        <div className="text-[11px] text-[#777777]">{m.label}</div>
                        <div className="mt-1.5 text-[24px] font-medium tracking-[-0.6px] text-[#F4F4F4]">
                          {m.value}
                        </div>
                        <div className="mt-1 font-mono text-[9.5px] text-[#858585]">
                          {m.delta}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_1fr]">
                    <div className="rounded-[5px] border border-[#292929] bg-[#0B0B0B] p-4">
                      <div className="mb-3 flex items-center justify-between text-[11px]">
                        <span className="text-[#F4F4F4]">Retrieval recall by run</span>
                        <span className="font-mono text-[9.5px] text-[#777777]">
                          LAST 6 RUNS
                        </span>
                      </div>
                      <svg viewBox="0 0 460 110" className="h-[110px] w-full">
                        {[20, 48, 76, 100].map((y) => (
                          <line key={y} x1="0" y1={y} x2="460" y2={y} stroke="#202020" strokeWidth="1" />
                        ))}
                        <polyline
                          points="20,88 104,76 188,68 272,54 356,36 440,24"
                          fill="none"
                          stroke="#E5E5E5"
                          strokeWidth="1.8"
                        />
                        {[
                          [20, 88],
                          [104, 76],
                          [188, 68],
                          [272, 54],
                          [356, 36],
                          [440, 24],
                        ].map(([x, y], i) => (
                          <circle key={i} cx={x} cy={y} r="3" fill="#F4F4F4" />
                        ))}
                      </svg>
                    </div>
                    <div className="rounded-[5px] border border-[#292929] bg-[#0B0B0B] p-4">
                      <div className="mb-3 text-[11px] text-[#F4F4F4]">Recent runs</div>
                      <div className="space-y-2.5 font-mono text-[11px]">
                        {[
                          ["Run 06", "92.4%"],
                          ["Run 05", "91.1%"],
                          ["Run 04", "89.6%"],
                        ].map(([run, score]) => (
                          <div
                            key={run}
                            className="flex items-center justify-between border-b border-[#202020] pb-2 text-[#A2A2A2] last:border-b-0"
                          >
                            <span>{run}</span>
                            <span className="text-[#F4F4F4]">{score}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[1px] text-[#777777]">
              <span>FIG. 02 / PIPELINE OVERVIEW</span>
              <span>ILLUSTRATIVE WORKSPACE</span>
            </div>
          </div>
        </section>

        {/* 06 / GET STARTED */}
        <section className="border-t border-[#292929] px-6 py-24 text-center lg:px-[120px] lg:py-[110px]">
          <div className="font-mono text-[11px] tracking-[1.15px] text-[#A2A2A2]">
            06 / GET STARTED
          </div>
          <h2 className="mx-auto mt-5 max-w-[680px] text-[36px] font-medium leading-[1.05] tracking-[-2px] text-[#F4F4F4] sm:text-[52px]">
            Build your first optimized RAG pipeline.
          </h2>
          <div className="mt-8 flex justify-center">
            <LinkButton href="/signup" size="lg" arrow>
              Get Started
            </LinkButton>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Activity, BarChart3, Bot, GitBranch, LayoutGrid } from "lucide-react";
import { BrandMark } from "@/components/ui/Brand";
import { useClickSound } from "@/components/ui/SoundProvider";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "pipeline", label: "Pipeline DAG", icon: GitBranch },
  { id: "evals", label: "Eval Matrix", icon: BarChart3 },
  { id: "agents", label: "Agent Log", icon: Bot },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function WorkspacePreview() {
  const [active, setActive] = useState<TabId>("overview");
  const { playClick } = useClickSound();

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111827] shadow-[0_24px_72px_rgba(0,0,0,0.3)]">
      {/* Chrome bar */}
      <div className="flex h-12 items-center justify-between border-b border-[#1E293B] bg-[#0B1019] px-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#334155]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#334155]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#A3E635]" />
        </div>
        <span className="font-mono text-[11px] font-medium text-[#94A3B8]">
          retriveos://pipeline-workspace
        </span>
        <span className="hidden rounded-md border border-[#1E293B] bg-[#111827] px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.08em] text-[#2563EB] sm:inline-flex items-center gap-1.5">
          <Activity size={10} />
          INTERACTIVE
        </span>
      </div>

      <div className="grid lg:grid-cols-[225px_1fr]">
        {/* Interactive Sidebar Tabs */}
        <aside className="border-b border-[#1E293B] bg-[#0B1019] p-3 lg:border-r lg:border-b-0 lg:p-4">
          <div className="mb-4 hidden items-center gap-2 px-2 lg:flex">
            <BrandMark size={18} />
            <span className="text-[16px] font-bold tracking-[-0.5px] text-[#FFFFFF]">
              Retrive<span className="text-[#2563EB]">Os</span>
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = active === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playClick("tick");
                    setActive(tab.id);
                  }}
                  className={cn(
                    "relative flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-3 text-[12px] font-medium transition-colors",
                    isActive
                      ? "text-[#93C5FD]"
                      : "text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#FFFFFF]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="workspaceActiveTab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/15"
                    />
                  )}
                  <Icon size={13} strokeWidth={2.2} className="relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Animated Preview Canvas */}
        <div className="min-h-[340px] p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {active === "overview" && (
                <>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-[10px] tracking-[1px] text-[#64748B]">
                        PIPELINES / KNOWLEDGE BASE
                      </div>
                      <h3 className="mt-1 text-[22px] font-bold tracking-[-0.5px] text-[#FFFFFF]">
                        Pipeline overview
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#A3E635]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A3E635]" />
                      READY TO DEPLOY
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { label: "Retrieval recall", value: "92.4%", delta: "+7.2 pp vs. baseline", accent: "var(--accent)" },
                      { label: "Answer relevance", value: "0.89", delta: "+0.06 vs. baseline", accent: "var(--accent)" },
                      { label: "P95 latency", value: "284 ms", delta: "-38 ms vs. baseline", accent: "var(--text-primary)" },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-[#1E293B] bg-[#0B1019] p-3.5"
                      >
                        <div className="font-mono text-[10px] uppercase text-[#94A3B8]">{m.label}</div>
                        <div
                          className="mt-1.5 font-mono text-[25px] font-bold tracking-[-0.6px]"
                          style={{ color: m.accent }}
                        >
                          {m.value}
                        </div>
                        <div className="mt-1 font-mono text-[9.5px] text-[#94A3B8]">
                          {m.delta}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_1fr]">
                    <div className="rounded-xl border border-[#1E293B] bg-[#0B1019] p-4">
                      <div className="mb-3 flex items-center justify-between font-mono text-[10.5px]">
                        <span className="font-bold text-[#FFFFFF]">RECALL@K BY EXPERIMENT</span>
                        <span className="text-[#2563EB]">LAST 6 RUNS</span>
                      </div>
                      <svg viewBox="0 0 460 110" className="h-[110px] w-full">
                        {[20, 48, 76, 100].map((y) => (
                          <line key={y} x1="0" y1={y} x2="460" y2={y} stroke="var(--border)" strokeWidth="1" />
                        ))}
                        <motion.polyline
                          points="20,88 104,76 188,68 272,54 356,36 440,22"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2.4"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.75, ease: "easeOut" }}
                        />
                        {[
                          [20, 88],
                          [104, 76],
                          [188, 68],
                          [272, 54],
                          [356, 36],
                          [440, 22],
                        ].map(([x, y], i) => (
                          <rect key={i} x={x - 3.5} y={y - 3.5} width="7" height="7" fill="var(--accent)" stroke="var(--bg-main)" strokeWidth="1.2" />
                        ))}
                      </svg>
                    </div>
                    <div className="rounded-xl border border-[#1E293B] bg-[#0B1019] p-4">
                      <div className="mb-3 font-mono text-[10.5px] font-bold text-[#FFFFFF]">RECENT RUNS</div>
                      <div className="space-y-2.5 font-mono text-[11px]">
                        {[
                          ["Run 06 • hybrid+rerank", "92.4%", true],
                          ["Run 05 • semantic-512", "91.1%", false],
                          ["Run 04 • recursive-384", "89.6%", false],
                        ].map(([run, score, winner]) => (
                          <div
                            key={run as string}
                            className="flex items-center justify-between border-b border-[#1E293B] pb-2 text-[#94A3B8] last:border-b-0"
                          >
                            <span className="truncate pr-2">{run}</span>
                            <span className={winner ? "font-bold text-[#2563EB]" : "text-[#FFFFFF]"}>
                              {score}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {active === "pipeline" && (
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="font-mono text-[10px] text-[#64748B]">VERSION V4 • IMMUTABLE</div>
                      <h3 className="mt-1 text-[22px] font-bold text-[#FFFFFF]">Active retrieval graph</h3>
                    </div>
                    <span className="rounded-full border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-1 text-[10px] font-semibold text-[#A3E635]">
                      SCHEMA VALID
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { step: "01", name: "Parser", detail: "PDF / MD / DOCX", color: "var(--accent-lime)" },
                      { step: "02", name: "Structure Chunk", detail: "512 tok • 64 ovlp", color: "var(--accent)" },
                      { step: "03", name: "Hybrid Search", detail: "Dense + BM25 α=0.6", color: "var(--accent)" },
                      { step: "04", name: "Rerank + Cite", detail: "top-K 18 → 5", color: "var(--accent)" },
                    ].map((node) => (
                      <div
                        key={node.step}
                        className="rounded-xl border border-[#1E293B] bg-[#0B1019] p-4"
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#64748B]">
                          <span>NODE {node.step}</span>
                          <span className="h-2 w-2" style={{ backgroundColor: node.color }} />
                        </div>
                        <div className="mt-3 text-[16px] font-bold text-[#FFFFFF]">{node.name}</div>
                        <div className="mt-1 font-mono text-[11px] text-[#94A3B8]">{node.detail}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#0B1019] p-4 font-mono text-[11px] text-[#94A3B8]">
                    <span className="text-[#2563EB]">$</span> pinecone.namespace = <span className="text-[#2563EB]">&quot;acme-docs-v4&quot;</span> · dim = 1024 · diff_reuse = <span className="text-[#2563EB]">84.2%</span>
                  </div>
                </div>
              )}

              {active === "evals" && (
                <div>
                  <div className="mb-5">
                    <div className="font-mono text-[10px] text-[#64748B]">DETERMINISTIC IR BENCHMARK</div>
                    <h3 className="mt-1 text-[22px] font-bold text-[#FFFFFF]">Experiment leaderboard</h3>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-[#1E293B] bg-[#0B1019]">
                    <table className="w-full text-left font-mono text-[11.5px]">
                      <thead className="border-b-2 border-[#1E293B] bg-[#1E293B] text-[#2563EB]">
                        <tr>
                          <th className="px-3.5 py-2.5">CONFIG</th>
                          <th className="px-3.5 py-2.5">RECALL@5</th>
                          <th className="px-3.5 py-2.5">MRR</th>
                          <th className="px-3.5 py-2.5">NDCG</th>
                          <th className="px-3.5 py-2.5">STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E293B]">
                        {[
                          ["structure + hybrid + rerank", "92.4%", "0.86", "0.91", "WINNER"],
                          ["semantic + dense-1024", "88.9%", "0.80", "0.85", "EVALED"],
                          ["recursive baseline", "85.2%", "0.74", "0.79", "BASE"],
                        ].map(([cfg, rec, mrr, ndcg, status], i) => (
                          <tr
                            key={cfg}
                            style={{
                              backgroundColor: i === 0
                                ? "color-mix(in srgb, var(--accent-lime) 4%, transparent)"
                                : undefined,
                            }}
                          >
                            <td className="px-3.5 py-3 text-[#FFFFFF]">{cfg}</td>
                            <td className="px-3.5 py-3 font-bold text-[#2563EB]">{rec}</td>
                            <td className="px-3.5 py-3 text-[#94A3B8]">{mrr}</td>
                            <td className="px-3.5 py-3 text-[#94A3B8]">{ndcg}</td>
                            <td className="px-3.5 py-3">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-[9.5px] font-semibold",
                                  i === 0
                                    ? "bg-[#A3E635]/10 text-[#A3E635]"
                                    : "border border-[#1E293B] text-[#94A3B8]"
                                )}
                              >
                                {status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {active === "agents" && (
                <div>
                  <div className="mb-5">
                    <div className="font-mono text-[10px] text-[#64748B]">ORCHESTRATOR TRACE</div>
                    <h3 className="mt-1 text-[22px] font-bold text-[#FFFFFF]">Live agent decision log</h3>
                  </div>
                  <div className="space-y-2.5 font-mono text-[11px]">
                    {[
                      { code: "A01", msg: "Detected 14 markdown tables & 28 fenced code blocks across 42 docs.", color: "var(--accent)" },
                      { code: "A02", msg: "Selected structure_aware chunking (512 tok / 64 overlap, repeat headers).", color: "var(--accent)" },
                      { code: "A03", msg: "Verified llama-text-embed-v2 (1024d) compatible with target namespace.", color: "var(--accent)" },
                      { code: "A04", msg: "Hybrid alpha=0.62 beat dense-only baseline by +7.2pp Recall@5.", color: "var(--accent)" },
                    ].map((log) => (
                      <div
                        key={log.code}
                        className="flex items-start gap-3 rounded-xl border border-[#1E293B] bg-[#0B1019] p-3"
                      >
                        <span
                          className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: log.color,
                            color: "var(--on-accent)",
                          }}
                        >
                          {log.code}
                        </span>
                        <span className="text-[#CBD5E1]">{log.msg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

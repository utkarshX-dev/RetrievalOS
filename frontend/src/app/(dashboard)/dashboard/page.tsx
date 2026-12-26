"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowUpRight,
  Bot,
  FileText,
  FlaskConical,
  FolderKanban,
  MessageSquare,
  Plus,
  Rocket,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, EmptyState, LinkButton, Skeleton, StatusBadge } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { DashboardSummary } from "@/types";

export default function DashboardOverviewPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => api<DashboardSummary>("/api/v1/dashboard/summary"),
  });

  const stats = [
    { label: "Total Projects", value: data?.total_projects ?? 0, icon: FolderKanban },
    { label: "Documents", value: data?.total_documents ?? 0, icon: FileText },
    { label: "Indexed Chunks", value: data?.total_chunks ?? 0, icon: Activity },
    { label: "Total Queries", value: data?.total_queries ?? 0, icon: MessageSquare },
    { label: "Active Deployments", value: data?.active_deployments ?? 0, icon: Rocket },
  ];

  return (
    <DashboardShell
      title="Overview"
      eyebrow="WORKSPACE"
      actions={
        <LinkButton href="/projects/new" size="sm">
          <Plus size={14} /> New Project
        </LinkButton>
      }
    >
      {isError && (
        <div className="mb-6 rounded-xl border border-[#F87171]/30 bg-[#F87171]/[0.08] p-4 text-[13px] text-[#FCA5A5]" role="alert">
          Failed to load dashboard metrics: {error instanceof Error ? error.message : "Unknown error"}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4 transition-colors hover:border-[#334155]">
            <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
              <span>{label}</span>
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{
                  border: "1px solid color-mix(in srgb, var(--accent) 28%, transparent)",
                  background: "color-mix(in srgb, var(--accent) 10%, transparent)",
                }}
              >
                <Icon size={15} style={{ color: "var(--accent)" }} />
              </span>
            </div>
            {isLoading ? (
              <Skeleton className="mt-4 h-8 w-16" />
            ) : (
              <div className="mt-3 text-[30px] font-semibold tabular-nums tracking-[-0.04em] text-white">
                {value.toLocaleString()}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Pipeline Health + Recent Agent Runs */}
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h2 className="text-[14px] font-medium text-[#FFFFFF]">Recent Projects</h2>
            <Link href="/projects" className="font-mono text-[10px] tracking-[0.8px] text-[#94A3B8] hover:text-[#FFFFFF]">
              VIEW ALL →
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : !data?.recent_projects?.length ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first RAG engineering project to upload documents, discover architectures, and deploy."
              action={<LinkButton href="/projects/new" size="sm" arrow>Create Project</LinkButton>}
            />
          ) : (
            <div className="divide-y divide-[#1E293B]">
              {data.recent_projects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-[#111827] px-2 -mx-2 rounded"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="truncate text-[13.5px] font-medium text-[#FFFFFF]">
                        {p.name}
                      </span>
                      <StatusBadge status={p.pipeline_status} />
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#64748B]">
                      {p.document_count} docs · {p.chunk_count} chunks · {p.query_count} queries · {p.llm_model}
                    </div>
                  </div>
                  <ArrowUpRight size={15} className="shrink-0 text-[#64748B]" />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h2 className="text-[14px] font-medium text-[#FFFFFF]">Pipeline Health</h2>
            <span className="font-mono text-[10px] text-[#64748B]">
              AVG {data?.avg_latency_ms ?? 0} MS
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Ready", data?.pipeline_health?.healthy ?? 0],
              ["Deployable", data?.pipeline_health?.ready_to_deploy ?? 0],
              ["Draft", data?.pipeline_health?.draft ?? 0],
              ["Failed", data?.pipeline_health?.failed ?? 0],
            ].map(([lbl, cnt]) => (
              <div key={String(lbl)} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.7px] text-[#64748B]">
                  {lbl}
                </div>
                <div className="mt-2 text-[22px] font-medium text-[#FFFFFF]">{cnt}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Agents + Experiments + Queries */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h2 className="flex items-center gap-2 text-[14px] font-medium text-[#FFFFFF]">
              <Bot size={14} className="text-[#94A3B8]" /> Recent Agent Activity
            </h2>
          </div>
          {!data?.recent_agent_runs?.length ? (
            <div className="py-10 text-center text-[12.5px] text-[#64748B]">
              No agent runs recorded yet. Build a pipeline to trigger autonomous agents.
            </div>
          ) : (
            <div className="space-y-3">
              {data.recent_agent_runs.map((run) => (
                <div key={run.id} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-[#FFFFFF]">
                      {run.agent_name}
                    </span>
                    <StatusBadge status={run.status} />
                  </div>
                  <p className="mt-1 text-[12px] text-[#94A3B8]">{run.summary}</p>
                  <div className="mt-1.5 font-mono text-[9.5px] text-[#64748B]">
                    {new Date(run.started_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h2 className="flex items-center gap-2 text-[14px] font-medium text-[#FFFFFF]">
              <FlaskConical size={14} className="text-[#94A3B8]" /> Recent Experiments &amp; Queries
            </h2>
          </div>
          {!data?.recent_experiments?.length && !data?.recent_queries?.length ? (
            <div className="py-10 text-center text-[12.5px] text-[#64748B]">
              No experiments or queries executed yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data?.recent_experiments?.slice(0, 3).map((exp) => (
                <div key={exp.id} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-[#FFFFFF]">
                      EXP · {exp.name}
                    </span>
                    <StatusBadge status={exp.status} />
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#64748B]">
                    {exp.candidates.length} candidates · {exp.mode.toUpperCase()}
                  </div>
                </div>
              ))}
              {data?.recent_queries?.slice(0, 3).map((q) => (
                <div key={q.id} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12.5px] text-[#FFFFFF]">{q.query}</span>
                    <span className="shrink-0 font-mono text-[10px] text-[#94A3B8]">
                      {q.latency_ms} ms
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[9.5px] text-[#64748B]">
                    {q.source.toUpperCase()} · {q.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}

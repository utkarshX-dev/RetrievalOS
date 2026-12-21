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
        <div className="mb-6 rounded-[6px] border border-[#4A4A4A] bg-[#141414] p-4 text-[13px] text-[#F4F4F4]">
          Failed to load dashboard metrics: {error instanceof Error ? error.message : "Unknown error"}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4 transition-colors hover:border-[#4A4A4A]">
            <div className="flex items-center justify-between text-[11px] text-[#858585]">
              <span>{label}</span>
              <Icon size={14} className="text-[#777777]" />
            </div>
            {isLoading ? (
              <Skeleton className="mt-4 h-8 w-16" />
            ) : (
              <div className="mt-3 text-[28px] font-medium tracking-[-0.8px] text-[#F4F4F4]">
                {value.toLocaleString()}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Pipeline Health + Recent Agent Runs */}
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
            <h2 className="text-[14px] font-medium text-[#F4F4F4]">Recent Projects</h2>
            <Link href="/projects" className="font-mono text-[10px] tracking-[0.8px] text-[#A2A2A2] hover:text-[#F4F4F4]">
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
            <div className="divide-y divide-[#202020]">
              {data.recent_projects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-[#121212] px-2 -mx-2 rounded"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="truncate text-[13.5px] font-medium text-[#F4F4F4]">
                        {p.name}
                      </span>
                      <StatusBadge status={p.pipeline_status} />
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#777777]">
                      {p.document_count} docs · {p.chunk_count} chunks · {p.query_count} queries · {p.llm_model}
                    </div>
                  </div>
                  <ArrowUpRight size={15} className="shrink-0 text-[#777777]" />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
            <h2 className="text-[14px] font-medium text-[#F4F4F4]">Pipeline Health</h2>
            <span className="font-mono text-[10px] text-[#777777]">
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
              <div key={String(lbl)} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.7px] text-[#777777]">
                  {lbl}
                </div>
                <div className="mt-2 text-[22px] font-medium text-[#F4F4F4]">{cnt}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Agents + Experiments + Queries */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
            <h2 className="flex items-center gap-2 text-[14px] font-medium text-[#F4F4F4]">
              <Bot size={14} className="text-[#A2A2A2]" /> Recent Agent Activity
            </h2>
          </div>
          {!data?.recent_agent_runs?.length ? (
            <div className="py-10 text-center text-[12.5px] text-[#777777]">
              No agent runs recorded yet. Build a pipeline to trigger autonomous agents.
            </div>
          ) : (
            <div className="space-y-3">
              {data.recent_agent_runs.map((run) => (
                <div key={run.id} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-[#F4F4F4]">
                      {run.agent_name}
                    </span>
                    <StatusBadge status={run.status} />
                  </div>
                  <p className="mt-1 text-[12px] text-[#A2A2A2]">{run.summary}</p>
                  <div className="mt-1.5 font-mono text-[9.5px] text-[#666666]">
                    {new Date(run.started_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
            <h2 className="flex items-center gap-2 text-[14px] font-medium text-[#F4F4F4]">
              <FlaskConical size={14} className="text-[#A2A2A2]" /> Recent Experiments &amp; Queries
            </h2>
          </div>
          {!data?.recent_experiments?.length && !data?.recent_queries?.length ? (
            <div className="py-10 text-center text-[12.5px] text-[#777777]">
              No experiments or queries executed yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data?.recent_experiments?.slice(0, 3).map((exp) => (
                <div key={exp.id} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-[#F4F4F4]">
                      EXP · {exp.name}
                    </span>
                    <StatusBadge status={exp.status} />
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#777777]">
                    {exp.candidates.length} candidates · {exp.mode.toUpperCase()}
                  </div>
                </div>
              ))}
              {data?.recent_queries?.slice(0, 3).map((q) => (
                <div key={q.id} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12.5px] text-[#F4F4F4]">{q.query}</span>
                    <span className="shrink-0 font-mono text-[10px] text-[#858585]">
                      {q.latency_ms} ms
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[9.5px] text-[#666666]">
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

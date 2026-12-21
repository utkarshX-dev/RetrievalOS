"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  FileText,
  FlaskConical,
  Gauge,
  KeyRound,
  MessageSquareCode,
  Rocket,
  ScrollText,
  Workflow,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, LinkButton, Skeleton, StatusBadge } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => api<{ item: Project }>(`/api/v1/projects/${projectId}`),
  });

  const project = data?.item;

  const modules = [
    { label: "Knowledge Base", desc: "Upload PDF, DOCX, TXT, MD, CSV and inspect chunks", href: `/projects/${projectId}/knowledge-base`, icon: FileText },
    { label: "Pipeline", desc: "Run autonomous discovery, view architecture graph, rollback versions", href: `/projects/${projectId}/pipeline`, icon: Workflow },
    { label: "Agents", desc: "Inspect orchestrator & specialist agent runs and decisions", href: `/projects/${projectId}/agents`, icon: Bot },
    { label: "Evaluation", desc: "Generate datasets and compute Recall@K, MRR, NDCG, faithfulness", href: `/projects/${projectId}/evaluation`, icon: Gauge },
    { label: "Experiments", desc: "Compare retrieval candidates and promote winning configs", href: `/projects/${projectId}/experiments`, icon: FlaskConical },
    { label: "Playground", desc: "Stream grounded answers with citations and inspect query traces", href: `/projects/${projectId}/playground`, icon: MessageSquareCode },
    { label: "Deployments", desc: "Publish hosted chatbots and manage access controls", href: `/projects/${projectId}/deployments`, icon: Rocket },
    { label: "API Keys", desc: "Issue and revoke hashed keys for POST /v1/query", href: `/projects/${projectId}/api-keys`, icon: KeyRound },
    { label: "Analytics", desc: "Track volume, P50/P95 latency, tokens, cost, and feedback", href: `/projects/${projectId}/analytics`, icon: BarChart3 },
    { label: "Query Logs", desc: "Paginated request log with full trace inspection", href: `/projects/${projectId}/logs`, icon: ScrollText },
  ];

  return (
    <DashboardShell
      title={project?.name ?? "Project"}
      eyebrow="PROJECT OVERVIEW"
      projectId={projectId}
      actions={
        <div className="flex gap-2">
          <LinkButton href={`/projects/${projectId}/knowledge-base`} variant="secondary" size="sm">
            Upload Docs
          </LinkButton>
          <LinkButton href={`/projects/${projectId}/playground`} size="sm" arrow>
            Open Playground
          </LinkButton>
        </div>
      }
    >
      {isLoading || !project ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <Card className="mb-6 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-[680px]">
                <div className="flex items-center gap-3">
                  <StatusBadge status={project.pipeline_status} />
                  <span className="font-mono text-[10px] text-[#777777]">
                    NS: {project.namespace}
                  </span>
                </div>
                <p className="mt-3 text-[13.5px] leading-[21px] text-[#A2A2A2]">
                  {project.description || project.use_case}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 font-mono text-right">
                <div>
                  <div className="text-[20px] font-medium text-[#F4F4F4]">{project.document_count}</div>
                  <div className="text-[9.5px] text-[#777777]">DOCS</div>
                </div>
                <div>
                  <div className="text-[20px] font-medium text-[#F4F4F4]">{project.chunk_count}</div>
                  <div className="text-[9.5px] text-[#777777]">CHUNKS</div>
                </div>
                <div>
                  <div className="text-[20px] font-medium text-[#F4F4F4]">{project.query_count}</div>
                  <div className="text-[9.5px] text-[#777777]">QUERIES</div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#202020] pt-4 font-mono text-[10px] text-[#858585]">
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2.5 py-1">LLM: {project.llm_model}</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2.5 py-1">EMB: {project.embedding_model} ({project.embedding_dimensions}d)</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2.5 py-1">QUALITY: {project.constraints?.quality_target}</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2.5 py-1">LATENCY BUDGET: {project.constraints?.max_latency_ms} ms</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2.5 py-1">COST: {project.constraints?.cost_target}</span>
            </div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map(({ label, desc, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                className="group flex flex-col justify-between rounded-[6px] border border-[#292929] bg-[#0E0E0E] p-4 transition-colors hover:border-[#4A4A4A]"
              >
                <div className="flex items-center justify-between">
                  <Icon size={16} className="text-[#A2A2A2] group-hover:text-[#F4F4F4]" />
                  <ArrowUpRight size={14} className="text-[#666666] group-hover:text-[#F4F4F4]" />
                </div>
                <div className="mt-4">
                  <div className="text-[14px] font-medium text-[#F4F4F4]">{label}</div>
                  <p className="mt-1 text-[12px] leading-[18px] text-[#777777]">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </DashboardShell>
  );
}

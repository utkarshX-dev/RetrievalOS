"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Gauge } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { LinkButton, Skeleton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { EvaluationDataset, EvaluationRun } from "@/types";

function formatCreatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function EvaluationMetricsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["evaluations", projectId],
    queryFn: () =>
      api<{ runs: EvaluationRun[]; datasets: EvaluationDataset[] }>(
        `/api/v1/projects/${projectId}/evaluations`
      ),
  });
  const runs = data?.runs ?? [];

  return (
    <DashboardShell
      title="Metrics"
      eyebrow="EVALUATION RESULTS"
      projectId={projectId}
      actions={
        <LinkButton
          href={`/projects/${projectId}/evaluation`}
          variant="secondary"
          size="sm"
        >
          <ArrowLeft size={14} /> Evaluation
        </LinkButton>
      }
    >
      <div className="mx-auto w-full max-w-5xl">
        <p className="mb-5 text-[13px] text-[#94A3B8]">
          Open an evaluation run to inspect its quality scores and individual test cases.
        </p>
        {isLoading ? (
          <Skeleton className="h-52 w-full" />
        ) : isError ? (
          <div role="alert" className="rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 p-5 text-[13px] text-[#FCA5A5]">
            {error instanceof Error ? error.message : "Could not load evaluation metrics."}
          </div>
        ) : runs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#1E293B] bg-[#111827]/60 px-5 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B] text-[#60A5FA]">
              <Gauge size={18} />
            </div>
            <h2 className="mt-4 text-[15px] font-semibold text-[#FFFFFF]">No metrics yet</h2>
            <p className="mt-1.5 text-[13px] text-[#94A3B8]">
              Run an evaluation on one of your saved datasets to see its results here.
            </p>
            <div className="mt-5">
              <LinkButton href={`/projects/${projectId}/evaluation/datasets`} size="sm">
                Browse datasets
              </LinkButton>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {runs.map((run) => (
              <Link
                key={run.id}
                href={`/projects/${projectId}/evaluation/metrics/${run.id}`}
                className="group flex flex-col gap-3 rounded-2xl border border-[#1E293B] bg-[#111827] p-4 transition-colors hover:border-[#334155] hover:bg-[#1E293B]/70 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <h2 className="truncate text-[14px] font-medium text-[#FFFFFF]">
                    {run.dataset_name}
                  </h2>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    {run.pipeline_label} · {run.passed_cases}/{run.total_cases} passed · {formatCreatedAt(run.created_at)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="flex gap-4 font-mono text-[10px] text-[#94A3B8]">
                    <span>R@K {(run.metrics.recall_at_k * 100).toFixed(1)}%</span>
                    <span>MRR {run.metrics.mrr.toFixed(3)}</span>
                    <span>NDCG {run.metrics.ndcg.toFixed(3)}</span>
                  </div>
                  <ArrowUpRight size={16} className="shrink-0 text-[#64748B] group-hover:text-[var(--accent)]" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

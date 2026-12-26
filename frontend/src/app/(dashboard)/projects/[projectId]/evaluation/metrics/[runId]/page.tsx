"use client";

import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, LinkButton, Skeleton, StatusBadge } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { EvaluationRun } from "@/types";

export default function EvaluationMetricsDetailPage() {
  const { projectId, runId } = useParams<{ projectId: string; runId: string }>();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["evaluation-run", projectId, runId],
    queryFn: async () => {
      const response = await api<{ runs: EvaluationRun[] }>(
        `/api/v1/projects/${projectId}/evaluations`
      );
      const item = response.runs.find((run) => run.id === runId);
      if (!item) throw new Error("Evaluation run not found.");
      return item;
    },
  });

  return (
    <DashboardShell
      title="Run metrics"
      eyebrow="EVALUATION RESULTS"
      projectId={projectId}
      actions={
        <>
          <LinkButton
            href={`/projects/${projectId}/evaluation/metrics`}
            variant="secondary"
            size="sm"
          >
            <ArrowLeft size={14} /> All metrics
          </LinkButton>
          {data && (
            <LinkButton
              href={`/projects/${projectId}/evaluation/datasets/${data.dataset_id}`}
              size="sm"
            >
              View dataset
            </LinkButton>
          )}
        </>
      }
    >
      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isError ? (
        <div role="alert" className="rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 p-5 text-[13px] text-[#FCA5A5]">
          {error instanceof Error ? error.message : "Could not load evaluation results."}
        </div>
      ) : !data ? (
        <Card className="p-6 text-[13px] text-[#94A3B8]">Evaluation run not found.</Card>
      ) : (
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[#FFFFFF]">{data.dataset_name}</h2>
              <p className="mt-1 text-[11px] text-[#94A3B8]">
                {data.pipeline_label} · {data.passed_cases}/{data.total_cases} cases passed
              </p>
            </div>
            <StatusBadge status={data.status} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: `Recall@${data.metrics.k}`, value: `${(data.metrics.recall_at_k * 100).toFixed(1)}%`, basis: "DETERMINISTIC" },
              { label: `Precision@${data.metrics.k}`, value: `${(data.metrics.precision_at_k * 100).toFixed(1)}%`, basis: "DETERMINISTIC" },
              { label: "MRR", value: data.metrics.mrr.toFixed(3), basis: "DETERMINISTIC" },
              { label: "NDCG", value: data.metrics.ndcg.toFixed(3), basis: "DETERMINISTIC" },
              { label: "Context relevance", value: data.metrics.context_relevance.toFixed(3), basis: "MODEL-BASED" },
              { label: "Answer relevance", value: data.metrics.answer_relevance.toFixed(3), basis: "MODEL-BASED" },
              { label: "Faithfulness", value: data.metrics.faithfulness.toFixed(3), basis: "MODEL-BASED" },
              { label: "Average latency", value: `${data.metrics.avg_latency_ms} ms`, basis: "DETERMINISTIC" },
            ].map((metric) => (
              <Card key={metric.label} className="p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                  <span>{metric.label}</span>
                  <span className="font-mono text-[8.5px] text-[#64748B]">{metric.basis}</span>
                </div>
                <div className="mt-2.5 text-[23px] font-medium text-[#FFFFFF]">{metric.value}</div>
              </Card>
            ))}
          </div>

          <Card className="mt-6 p-5">
            <h2 className="mb-4 border-b border-[#1E293B] pb-3 text-[14px] font-medium text-[#FFFFFF]">
              Individual test cases
            </h2>
            <div className="space-y-3">
              {data.cases.map((testCase, index) => (
                <div key={testCase.id} className="rounded-xl border border-[#1E293B] bg-[#111827] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-[13px] font-medium text-[#FFFFFF]">
                      {index + 1}. {testCase.question}
                    </h3>
                    <StatusBadge status={testCase.passed ? "PASS" : "FAILED"} />
                  </div>
                  <p className="mt-2 text-[12px] leading-5 text-[#94A3B8]">
                    {testCase.generated_answer}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px] text-[#64748B]">
                    <span>R@K: {testCase.recall_at_k}</span>
                    <span>P@K: {testCase.precision_at_k}</span>
                    <span>MRR: {testCase.reciprocal_rank}</span>
                    <span>NDCG: {testCase.ndcg}</span>
                    <span>Faithfulness: {testCase.faithfulness}</span>
                    <span>Latency: {testCase.latency_ms} ms</span>
                    <span>Sources: {testCase.retrieved_doc_names.join(", ") || "None"}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}

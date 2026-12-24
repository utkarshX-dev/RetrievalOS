"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Database, Gauge, Play } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  Button,
  Card,
  EmptyState,
  Skeleton,
  StatusBadge,
} from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { EvaluationDataset, EvaluationRun } from "@/types";

export default function EvaluationPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["evaluations", projectId],
    queryFn: () =>
      api<{ runs: EvaluationRun[]; datasets: EvaluationDataset[] }>(
        `/api/v1/projects/${projectId}/evaluations`
      ),
  });

  const genMut = useMutation({
    mutationFn: () =>
      api(`/api/v1/projects/${projectId}/evaluations/generate-dataset`, {
        method: "POST",
        body: JSON.stringify({ max_questions: 8 }),
      }),
    onSuccess: () => {
      toast.success("Evaluation dataset generated from indexed chunks");
      qc.invalidateQueries({ queryKey: ["evaluations", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Generation failed"),
  });

  const runMut = useMutation({
    mutationFn: () =>
      api<{ item: EvaluationRun }>(`/api/v1/projects/${projectId}/evaluations/run`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
    onSuccess: (res) => {
      toast.success("Evaluation completed");
      setSelectedRunId(res.item.id);
      qc.invalidateQueries({ queryKey: ["evaluations", projectId] });
      qc.invalidateQueries({ queryKey: ["pipeline", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Evaluation failed"),
  });

  const runs = data?.runs ?? [];
  const datasets = data?.datasets ?? [];
  const activeRun = runs.find((r) => r.id === selectedRunId) ?? runs[0];

  return (
    <DashboardShell
      title="Evaluation"
      eyebrow="QUALITY METRICS"
      projectId={projectId}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={genMut.isPending}
            onClick={() => genMut.mutate()}
            className="bg-[#6D28D9] text-white border-[#3B82F6] hover:bg-[#7C3AED] hover:border-[#60A5FA] ![box-shadow:4px_4px_0px_#2563EB] hover:![box-shadow:2px_2px_0px_#3B82F6] active:![box-shadow:0px_0px_0px_#3B82F6]"
          >
            <Database size={14} /> Generate Dataset
          </Button>
          <Button size="sm" loading={runMut.isPending} onClick={() => runMut.mutate()}>
            <Play size={14} /> Run Evaluation
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Skeleton className="h-60 w-full" />
      ) : !activeRun && datasets.length === 0 ? (
        <EmptyState
          icon={Gauge}
          title="No evaluations yet"
          description="Generate a grounded test dataset from your indexed documents and measure Recall@K, Precision@K, MRR, NDCG, relevance, and faithfulness."
          action={
            <Button
              loading={genMut.isPending}
              onClick={() => genMut.mutate()}
              className="bg-[#6D28D9] text-white border-[#3B82F6] hover:bg-[#7C3AED] hover:border-[#60A5FA] ![box-shadow:4px_4px_0px_#2563EB] hover:![box-shadow:2px_2px_0px_#3B82F6] active:![box-shadow:0px_0px_0px_#3B82F6]"
            >
              <Database size={14} /> Generate Eval Dataset
            </Button>
          }
        />
      ) : (
        <>
          {datasets.length > 0 && (
            <Card className="mb-6 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
                <div>
                  <h2 className="text-[14px] font-medium text-[#F4F4F4]">
                    Evaluation Datasets ({datasets.length})
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#777777]">
                    Latest: {datasets[0].name} · {datasets[0].question_count} grounded questions
                  </p>
                </div>
                {!activeRun && (
                  <Button size="sm" loading={runMut.isPending} onClick={() => runMut.mutate()}>
                    <Play size={14} /> Run Evaluation Now
                  </Button>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {datasets[0].items.slice(0, 6).map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3 text-[12px]"
                  >
                    <div className="font-medium text-[#F4F4F4]">
                      {idx + 1}. {item.question}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#777777]">
                      Sources: {item.expected_doc_names.join(", ") || "Indexed corpus"}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeRun && (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#777777]">
                <span>
                  RUN: {activeRun.dataset_name} · {activeRun.pipeline_label} · {activeRun.passed_cases}/{activeRun.total_cases} PASSED
                </span>
                <StatusBadge status={activeRun.mode.toUpperCase()} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { k: `Recall@${activeRun.metrics.k}`, v: `${(activeRun.metrics.recall_at_k * 100).toFixed(1)}%`, raw: activeRun.metrics.recall_at_k, basis: "DETERMINISTIC" },
                  { k: `Precision@${activeRun.metrics.k}`, v: `${(activeRun.metrics.precision_at_k * 100).toFixed(1)}%`, raw: activeRun.metrics.precision_at_k, basis: "DETERMINISTIC" },
                  { k: "MRR", v: activeRun.metrics.mrr.toFixed(3), raw: activeRun.metrics.mrr, basis: "DETERMINISTIC" },
                  { k: "NDCG", v: activeRun.metrics.ndcg.toFixed(3), raw: activeRun.metrics.ndcg, basis: "DETERMINISTIC" },
                  { k: "Context Relevance", v: activeRun.metrics.context_relevance.toFixed(3), raw: activeRun.metrics.context_relevance, basis: "MODEL-BASED" },
                  { k: "Answer Relevance", v: activeRun.metrics.answer_relevance.toFixed(3), raw: activeRun.metrics.answer_relevance, basis: "MODEL-BASED" },
                  { k: "Faithfulness", v: activeRun.metrics.faithfulness.toFixed(3), raw: activeRun.metrics.faithfulness, basis: "MODEL-BASED" },
                  { k: "Avg Latency", v: `${activeRun.metrics.avg_latency_ms} ms`, raw: activeRun.metrics.avg_latency_ms, isLatency: true, basis: "DETERMINISTIC" },
                ].map((m) => {
                  const tier = m.isLatency
                    ? m.raw <= 1000
                      ? "good"
                      : m.raw <= 2500
                      ? "warn"
                      : "bad"
                    : m.raw >= 0.75
                    ? "good"
                    : m.raw >= 0.5
                    ? "warn"
                    : "bad";
                  const valueColor =
                    tier === "good"
                      ? "text-[#4ADE80]"
                      : tier === "warn"
                      ? "text-[#FB923C]"
                      : "text-[#F87171]";
                  return (
                    <Card key={m.k} className="p-4">
                      <div className="flex items-center justify-between text-[11px] text-[#858585]">
                        <span>{m.k}</span>
                        <span className="font-mono text-[8.5px] text-[#666666]">{m.basis}</span>
                      </div>
                      <div className={`mt-2.5 text-[24px] font-medium ${valueColor}`}>{m.v}</div>
                    </Card>
                  );
                })}
              </div>

              <Card className="mt-6 p-5">
                <h2 className="mb-4 border-b border-[#202020] pb-3 text-[14px] font-medium text-[#F4F4F4]">
                  Individual Test Cases
                </h2>
                <div className="space-y-3">
                  {activeRun.cases.map((c, idx) => (
                    <div key={c.id} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="text-[13px] font-medium text-[#F4F4F4]">
                          {idx + 1}. {c.question}
                        </div>
                        <StatusBadge status={c.passed ? "PASS" : "FAILED"} />
                      </div>
                      <p className="mt-2 text-[12px] leading-[18px] text-[#A2A2A2]">
                        {c.generated_answer.slice(0, 260)}
                        {c.generated_answer.length > 260 ? "..." : ""}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px] text-[#777777]">
                        <span>R@K: {c.recall_at_k}</span>
                        <span>P@K: {c.precision_at_k}</span>
                        <span>MRR: {c.reciprocal_rank}</span>
                        <span>NDCG: {c.ndcg}</span>
                        <span>Faith: {c.faithfulness}</span>
                        <span>Latency: {c.latency_ms} ms</span>
                        <span>Sources: {c.retrieved_doc_names.join(", ") || "none"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}

          {runs.length > 1 && (
            <Card className="mt-6 p-5">
              <h2 className="mb-3 text-[14px] font-medium text-[#F4F4F4]">Evaluation History</h2>
              <div className="divide-y divide-[#202020]">
                {runs.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRunId(r.id)}
                    className="flex w-full items-center justify-between py-2.5 text-left text-[12.5px] hover:bg-[#121212] px-2 -mx-2 rounded"
                  >
                    <span className="text-[#F4F4F4]">
                      {r.dataset_name} <span className="text-[#777777]">· {r.pipeline_label}</span>
                    </span>
                    <span className="font-mono text-[10.5px] text-[#A2A2A2]">
                      R@K {(r.metrics.recall_at_k * 100).toFixed(1)}% · MRR {r.metrics.mrr}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </DashboardShell>
  );
}

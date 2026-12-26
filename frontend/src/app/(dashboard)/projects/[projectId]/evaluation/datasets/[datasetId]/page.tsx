"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Play } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, LinkButton, Skeleton, StatusBadge } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { EvaluationDataset, EvaluationRun } from "@/types";

export default function EvaluationDatasetPage() {
  const { projectId, datasetId } = useParams<{ projectId: string; datasetId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["evaluations", projectId],
    queryFn: () =>
      api<{ runs: EvaluationRun[]; datasets: EvaluationDataset[] }>(
        `/api/v1/projects/${projectId}/evaluations`
      ),
  });
  const dataset = data?.datasets.find((item) => item.id === datasetId);
  const latestRun = data?.runs.find((run) => run.dataset_id === datasetId);
  const runMutation = useMutation({
    mutationFn: () =>
      api<{ item: EvaluationRun }>(`/api/v1/projects/${projectId}/evaluations/run`, {
        method: "POST",
        body: JSON.stringify({ dataset_id: datasetId }),
      }),
    onSuccess: async ({ item }) => {
      toast.success("Evaluation completed");
      await queryClient.invalidateQueries({ queryKey: ["evaluations", projectId] });
      router.push(`/projects/${projectId}/evaluation/metrics/${item.id}`);
    },
    onError: (runError) =>
      toast.error(runError instanceof Error ? runError.message : "Evaluation failed"),
  });

  return (
    <DashboardShell
      title={dataset?.name ?? "Dataset"}
      eyebrow="PREVIOUS DATASET"
      projectId={projectId}
      actions={
        <>
          <LinkButton
            href={`/projects/${projectId}/evaluation/datasets`}
            variant="secondary"
            size="sm"
          >
            <ArrowLeft size={14} /> Previous datasets
          </LinkButton>
          {latestRun && (
            <LinkButton
              href={`/projects/${projectId}/evaluation/metrics/${latestRun.id}`}
              size="sm"
            >
              View metrics
            </LinkButton>
          )}
          <Button size="sm" loading={runMutation.isPending} onClick={() => runMutation.mutate()}>
            <Play size={14} /> Run evaluation
          </Button>
        </>
      }
    >
      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isError ? (
        <div role="alert" className="rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 p-5 text-[13px] text-[#FCA5A5]">
          {error instanceof Error ? error.message : "Could not load this dataset."}
        </div>
      ) : !dataset ? (
        <Card className="p-6 text-[13px] text-[#94A3B8]">Dataset not found.</Card>
      ) : (
        <div className="mx-auto w-full max-w-5xl space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="text-[15px] font-semibold text-[#FFFFFF]">Dataset questions</h2>
              <p className="mt-1 text-[12px] text-[#94A3B8]">
                {dataset.question_count} grounded questions · Version {dataset.version}
              </p>
            </div>
            {latestRun && <StatusBadge status={latestRun.status} />}
          </Card>
          {dataset.items.map((item, index) => (
            <Card key={item.id} className="p-5">
              <h3 className="text-[13px] font-medium leading-6 text-[#FFFFFF]">
                <span className="mr-2 font-mono text-[10px] text-[#64748B]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item.question}
              </h3>
              <p className="mt-3 text-[12px] leading-5 text-[#94A3B8]">
                Expected evidence: {item.expected_doc_names.join(", ") || "Indexed corpus"}
              </p>
              {item.expected_answer_hint && (
                <p className="mt-2 border-t border-[#1E293B] pt-3 text-[12px] leading-5 text-[#64748B]">
                  Expected answer hint: {item.expected_answer_hint}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

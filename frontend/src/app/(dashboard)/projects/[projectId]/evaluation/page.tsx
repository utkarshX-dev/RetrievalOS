"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Database, Gauge } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { EvaluationDataset } from "@/types";

export default function EvaluationPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const generateDataset = useMutation({
    mutationFn: () =>
      api<{ item: EvaluationDataset }>(
        `/api/v1/projects/${projectId}/evaluations/generate-dataset`,
        {
          method: "POST",
          body: JSON.stringify({ max_questions: 8 }),
        }
      ),
    onSuccess: async ({ item }) => {
      toast.success("Evaluation dataset generated");
      await queryClient.invalidateQueries({ queryKey: ["evaluations", projectId] });
      router.push(`/projects/${projectId}/evaluation/datasets/${item.id}`);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Dataset generation failed"),
  });

  return (
    <DashboardShell
      title="Evaluation"
      eyebrow="QUALITY WORKSPACE"
      projectId={projectId}
      actions={
        <Button
          size="sm"
          loading={generateDataset.isPending}
          onClick={() => generateDataset.mutate()}
        >
          <Database size={14} /> Generate Dataset
        </Button>
      }
    >
      <div className="mx-auto grid w-full max-w-5xl gap-4 md:grid-cols-2">
        <Link
          href={`/projects/${projectId}/evaluation/datasets`}
          className="group rounded-2xl border border-[#1E293B] bg-[#111827] p-6 transition-colors hover:border-[#334155] hover:bg-[#1E293B]/70"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B]/70 text-[#60A5FA]">
              <Database size={19} />
            </div>
            <ArrowRight
              size={17}
              className="mt-1 text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[var(--accent)]"
            />
          </div>
          <h2 className="mt-5 text-[16px] font-semibold text-[#FFFFFF]">Previous datasets</h2>
          <p className="mt-1.5 max-w-sm text-[13px] leading-5 text-[#94A3B8]">
            Browse saved evaluation sets, review their questions, and open the results for each run.
          </p>
        </Link>

        <Link
          href={`/projects/${projectId}/evaluation/metrics`}
          className="group rounded-2xl border border-[#1E293B] bg-[#111827] p-6 transition-colors hover:border-[#334155] hover:bg-[#1E293B]/70"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B]/70 text-[#60A5FA]">
              <Gauge size={19} />
            </div>
            <ArrowRight
              size={17}
              className="mt-1 text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[var(--accent)]"
            />
          </div>
          <h2 className="mt-5 text-[16px] font-semibold text-[#FFFFFF]">Metrics</h2>
          <p className="mt-1.5 max-w-sm text-[13px] leading-5 text-[#94A3B8]">
            Review evaluation runs, retrieval quality scores, latency, and test-case results.
          </p>
        </Link>
      </div>
    </DashboardShell>
  );
}

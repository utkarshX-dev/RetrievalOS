"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Database, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { LinkButton, Skeleton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { EvaluationDataset, EvaluationRun } from "@/types";

function formatCreatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export default function EvaluationDatasetsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["evaluations", projectId],
    queryFn: () =>
      api<{ runs: EvaluationRun[]; datasets: EvaluationDataset[] }>(
        `/api/v1/projects/${projectId}/evaluations`
      ),
  });
  const runs = data?.runs ?? [];
  const filteredDatasets = useMemo(() => {
    const datasets = data?.datasets ?? [];
    const term = search.trim().toLowerCase();
    return term
      ? datasets.filter((dataset) => dataset.name.toLowerCase().includes(term))
      : datasets;
  }, [data?.datasets, search]);

  return (
    <DashboardShell
      title="Previous datasets"
      eyebrow="EVALUATION HISTORY"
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
        <div className="mb-5 flex flex-col gap-1">
          <p className="text-[13px] text-[#94A3B8]">
            Inspect saved question sets and open their evaluation results.
          </p>
        </div>

        <label className="mb-5 flex h-11 items-center gap-2.5 rounded-xl border border-[#1E293B] bg-[#111827] px-3.5 text-[#94A3B8] focus-within:border-[var(--accent)]">
          <Search size={16} className="shrink-0" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search datasets"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#FFFFFF] outline-none placeholder:text-[#64748B]"
            aria-label="Search datasets"
          />
        </label>

        {isLoading ? (
          <Skeleton className="h-52 w-full" />
        ) : isError ? (
          <div role="alert" className="rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 p-5 text-[13px] text-[#FCA5A5]">
            {error instanceof Error ? error.message : "Could not load previous datasets."}
          </div>
        ) : filteredDatasets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#1E293B] bg-[#111827]/60 px-5 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B] text-[#60A5FA]">
              <Database size={18} />
            </div>
            <h2 className="mt-4 text-[15px] font-semibold text-[#FFFFFF]">
              {search.trim() ? "No matching datasets" : "No datasets yet"}
            </h2>
            <p className="mt-1.5 text-[13px] text-[#94A3B8]">
              {search.trim()
                ? "Try another search term."
                : "Generate an evaluation dataset to start measuring your project."}
            </p>
            {!search.trim() && (
              <div className="mt-5">
                <LinkButton href={`/projects/${projectId}/evaluation`} size="sm">
                  <Database size={14} /> Generate dataset
                </LinkButton>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredDatasets.map((dataset) => {
              const latestRun = runs.find((run) => run.dataset_id === dataset.id);
              return (
                <article
                  key={dataset.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#1E293B] bg-[#111827] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <h2 className="truncate text-[14px] font-medium text-[#FFFFFF]">
                      {dataset.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#94A3B8]">
                      <span>{dataset.question_count} questions</span>
                      <span>Created {formatCreatedAt(dataset.created_at)}</span>
                      <span className="font-mono text-[#64748B]">
                        {latestRun
                          ? latestRun.status === "COMPLETED"
                            ? `${latestRun.passed_cases}/${latestRun.total_cases} passed`
                            : latestRun.status
                          : "Not evaluated"}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <LinkButton
                      href={`/projects/${projectId}/evaluation/datasets/${dataset.id}`}
                      variant="secondary"
                      size="sm"
                    >
                      View dataset
                    </LinkButton>
                    <LinkButton
                      href={
                        latestRun
                          ? `/projects/${projectId}/evaluation/metrics/${latestRun.id}`
                          : `/projects/${projectId}/evaluation/datasets/${dataset.id}`
                      }
                      size="sm"
                    >
                      {latestRun ? "View metrics" : "Run evaluation"}
                      <ArrowUpRight size={14} />
                    </LinkButton>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

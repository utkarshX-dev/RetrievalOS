"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Check, FlaskConical, Play, Plus } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  StatusBadge,
} from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { Experiment } from "@/types";

export default function ExperimentsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("Retrieval & Reranking Comparison");
  const [description, setDescription] = useState("Compare dense vs hybrid retrieval and reranking impact.");
  const [selectedExpId, setSelectedExpId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["experiments", projectId],
    queryFn: () => api<{ items: Experiment[] }>(`/api/v1/projects/${projectId}/experiments`),
  });

  const createMut = useMutation({
    mutationFn: () =>
      api<{ item: Experiment }>(`/api/v1/projects/${projectId}/experiments`, {
        method: "POST",
        body: JSON.stringify({ name, description }),
      }),
    onSuccess: (res) => {
      toast.success("Experiment created");
      setCreateOpen(false);
      setSelectedExpId(res.item.id);
      qc.invalidateQueries({ queryKey: ["experiments", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to create experiment"),
  });

  const runMut = useMutation({
    mutationFn: (expId: string) =>
      api<{ item: Experiment }>(`/api/v1/experiments/${expId}/run`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Experiment completed");
      qc.invalidateQueries({ queryKey: ["experiments", projectId] });
      qc.invalidateQueries({ queryKey: ["agents", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Experiment run failed"),
  });

  const promoteMut = useMutation({
    mutationFn: ({ expId, candidateId }: { expId: string; candidateId: string }) =>
      api(`/api/v1/experiments/${expId}/select-winner`, {
        method: "POST",
        body: JSON.stringify({ candidate_id: candidateId }),
      }),
    onSuccess: () => {
      toast.success("Winning candidate promoted to active pipeline version");
      qc.invalidateQueries({ queryKey: ["experiments", projectId] });
      qc.invalidateQueries({ queryKey: ["pipeline", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Promotion failed"),
  });

  const exps = data?.items ?? [];
  const active = exps.find((e) => e.id === selectedExpId) ?? exps[0];

  const chartData =
    active?.candidates
      .filter((c) => c.metrics)
      .map((c) => ({
        name: c.label.length > 22 ? c.label.slice(0, 22) + "…" : c.label,
        recall: Number(((c.metrics?.recall_at_k ?? 0) * 100).toFixed(1)),
        precision: Number(((c.metrics?.precision_at_k ?? 0) * 100).toFixed(1)),
        faithfulness: Number(((c.metrics?.faithfulness ?? 0) * 100).toFixed(1)),
      })) ?? [];

  return (
    <DashboardShell
      title="Experiments"
      eyebrow="OPTIMIZATION & BENCHMARKS"
      projectId={projectId}
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={14} /> New Experiment
        </Button>
      }
    >
      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : !active ? (
        <EmptyState
          icon={FlaskConical}
          title="No experiments yet"
          description="Create a controlled experiment to compare dense vs hybrid retrieval, top-K depth, and reranking on your project evaluation dataset."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus size={14} /> Create Experiment
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {/* Selector bar */}
          <div className="flex flex-wrap items-center gap-2">
            {exps.map((e) => (
              <button
                key={e.id}
                onClick={() => setSelectedExpId(e.id)}
                className={`rounded-[5px] border px-3 py-1.5 text-[12px] transition-colors ${
                  active.id === e.id
                    ? "border-[#F4F4F4] bg-[#161616] text-[#F4F4F4]"
                    : "border-[#292929] bg-[#0B0B0B] text-[#858585] hover:text-[#F4F4F4]"
                }`}
              >
                {e.name}
              </button>
            ))}
          </div>

          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#202020] pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-[18px] font-medium text-[#F4F4F4]">{active.name}</h2>
                  <StatusBadge status={active.status} />
                </div>
                <p className="mt-1 text-[12.5px] text-[#777777]">{active.description}</p>
              </div>
              <Button
                size="sm"
                loading={runMut.isPending}
                onClick={() => runMut.mutate(active.id)}
              >
                <Play size={13} /> {active.status === "COMPLETED" ? "Re-run" : "Run Experiment"}
              </Button>
            </div>

            {active.agent_recommendations.length > 0 && (
              <div className="mt-4 rounded-[5px] border border-[#292929] bg-[#0B0B0B] p-3.5 text-[12.5px] text-[#BDBDBD]">
                <div className="mb-1 font-mono text-[9.5px] tracking-[0.9px] uppercase text-[#777777]">
                  OPTIMIZATION AGENT RECOMMENDATIONS
                </div>
                <ul className="list-disc pl-4 space-y-1">
                  {active.agent_recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {chartData.length > 0 && (
              <div className="mt-6 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid stroke="#202020" vertical={false} />
                    <XAxis dataKey="name" stroke="#777777" fontSize={10} />
                    <YAxis stroke="#777777" fontSize={10} domain={[0, 100]} />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,0.04)" }}
                      contentStyle={{
                        background: "#141414",
                        border: "1px solid #292929",
                        borderRadius: 6,
                        fontSize: 11,
                        color: "#F4F4F4",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 10, color: "#A2A2A2" }}
                    />
                    <Bar dataKey="recall" name="Recall@K %" fill="#10B981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="precision" name="Precision@K %" fill="#6366F1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="faithfulness" name="Faithfulness %" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-[12px]">
                <thead className="border-b border-[#292929] font-mono text-[9.5px] uppercase text-[#777777]">
                  <tr>
                    <th className="py-2.5 pr-4">Candidate</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Recall@K</th>
                    <th className="py-2.5 pr-4">Precision</th>
                    <th className="py-2.5 pr-4">MRR</th>
                    <th className="py-2.5 pr-4">Latency</th>
                    <th className="py-2.5 pr-4">Score</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202020]">
                  {active.candidates.map((c) => {
                    const isWinner = active.winner_candidate_id === c.id;
                    return (
                      <tr key={c.id} className={isWinner ? "bg-[#141414]" : ""}>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-[#F4F4F4]">{c.label}</div>
                          <div className="font-mono text-[10px] text-[#777777]">
                            {c.config.retrieval_strategy} · k={c.config.top_k} · rerank={c.config.reranking_enabled ? "on" : "off"}
                          </div>
                        </td>
                        <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                        <td className="py-3 pr-4 font-mono text-[#F4F4F4]">
                          {c.metrics ? `${(c.metrics.recall_at_k * 100).toFixed(1)}%` : "—"}
                          {c.delta_recall_pp !== null && c.delta_recall_pp !== undefined && c.delta_recall_pp !== 0 && (
                            <span className="ml-1.5 text-[10px] text-[#858585]">
                              ({c.delta_recall_pp > 0 ? "+" : ""}{c.delta_recall_pp}pp)
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#A2A2A2]">
                          {c.metrics ? `${(c.metrics.precision_at_k * 100).toFixed(1)}%` : "—"}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#A2A2A2]">
                          {c.metrics ? c.metrics.mrr.toFixed(3) : "—"}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#A2A2A2]">
                          {c.metrics ? `${c.metrics.avg_latency_ms} ms` : "—"}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#F4F4F4]">
                          {c.status === "COMPLETED" ? c.score.toFixed(3) : "—"}
                        </td>
                        <td className="py-3 text-right">
                          {c.status === "COMPLETED" && (
                            <Button
                              variant={isWinner ? "primary" : "secondary"}
                              size="sm"
                              loading={promoteMut.isPending}
                              onClick={() => promoteMut.mutate({ expId: active.id, candidateId: c.id })}
                            >
                              {isWinner && <Check size={12} />}
                              {isWinner ? "Promote Winner" : "Select"}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Experiment"
        description="Automatically generates controlled retrieval & reranking candidates around your active pipeline."
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-[12px] text-[#A2A2A2]">Experiment Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#A2A2A2]">Hypothesis / Description</label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button loading={createMut.isPending} onClick={() => createMut.mutate()}>
              Create Experiment
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}

"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Play } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Skeleton, StatusBadge } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { AgentProfile, AgentRun } from "@/types";

export default function AgentsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [expandedRun, setExpandedRun] = useState<string | null>(null);

  const { data: profilesData, isLoading } = useQuery({
    queryKey: ["agents", projectId],
    queryFn: () => api<{ items: AgentProfile[] }>(`/api/v1/projects/${projectId}/agents`),
  });

  const { data: runsData } = useQuery({
    queryKey: ["agent-runs", projectId],
    queryFn: () => api<{ items: AgentRun[] }>(`/api/v1/projects/${projectId}/agents/runs`),
  });

  const runMut = useMutation({
    mutationFn: () => api(`/api/v1/projects/${projectId}/pipeline/build`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Autonomous agents completed pipeline discovery");
      qc.invalidateQueries({ queryKey: ["agents", projectId] });
      qc.invalidateQueries({ queryKey: ["agent-runs", projectId] });
      qc.invalidateQueries({ queryKey: ["pipeline", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Agent run failed"),
  });

  const profiles = profilesData?.items ?? [];
  const runs = runsData?.items ?? [];

  return (
    <DashboardShell
      title="Agents"
      eyebrow="AUTONOMOUS SYSTEM"
      projectId={projectId}
      actions={
        <Button size="sm" loading={runMut.isPending} onClick={() => runMut.mutate()}>
          <Play size={14} /> Run Orchestrator
        </Button>
      }
    >
      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {profiles.map((agent) => (
              <Card key={agent.key} className="p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#777777]">{agent.code}</span>
                    <StatusBadge status={agent.status} />
                  </div>
                  <h3 className="mt-2.5 text-[14.5px] font-medium text-[#F4F4F4]">
                    {agent.name}
                  </h3>
                  <div className="text-[11px] text-[#858585]">{agent.role}</div>
                  <p className="mt-2 text-[12px] leading-[18px] text-[#777777]">
                    {agent.description}
                  </p>
                </div>
                <div className="mt-3 border-t border-[#202020] pt-2.5 text-[11px] text-[#A2A2A2]">
                  {agent.last_summary}
                </div>
              </Card>
            ))}
          </div>

          <Card className="mt-6 p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#202020] pb-3">
              <h2 className="flex items-center gap-2 text-[14px] font-medium text-[#F4F4F4]">
                <Bot size={15} className="text-[#A2A2A2]" /> Decision &amp; Run History
              </h2>
              <span className="font-mono text-[10px] text-[#777777]">
                {runs.length} RUNS
              </span>
            </div>

            {runs.length === 0 ? (
              <div className="py-10 text-center text-[12.5px] text-[#777777]">
                No agent runs recorded yet. Click &quot;Run Orchestrator&quot; to inspect live agent decisions.
              </div>
            ) : (
              <div className="divide-y divide-[#202020]">
                {runs.map((run) => {
                  const open = expandedRun === run.id;
                  return (
                    <div key={run.id} className="py-3.5">
                      <button
                        onClick={() => setExpandedRun(open ? null : run.id)}
                        className="flex w-full items-center justify-between gap-4 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[13px] font-medium text-[#F4F4F4]">
                              {run.agent_name}
                            </span>
                            <span className="font-mono text-[10px] text-[#777777]">
                              · {run.current_task}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#A2A2A2]">{run.summary}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="hidden font-mono text-[10px] text-[#666666] sm:inline">
                            {new Date(run.started_at).toLocaleTimeString()}
                          </span>
                          <StatusBadge status={run.status} />
                        </div>
                      </button>

                      {open && (
                        <div className="mt-3 space-y-3 rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-4">
                          {run.decisions.map((d) => (
                            <div key={d.id}>
                              <div className="flex items-center justify-between text-[12px]">
                                <span className="font-medium text-[#F4F4F4]">{d.title}</span>
                                <span className="font-mono text-[10px] text-[#A2A2A2]">
                                  confidence {(d.confidence * 100).toFixed(0)}%
                                </span>
                              </div>
                              <p className="mt-1 text-[12px] text-[#858585]">{d.rationale}</p>
                              <pre className="mt-2 overflow-x-auto rounded border border-[#202020] bg-[#080808] p-2.5 font-mono text-[10.5px] text-[#A2A2A2]">
                                {JSON.stringify(d.parameters, null, 2)}
                              </pre>
                            </div>
                          ))}
                          {run.logs.length > 0 && (
                            <div className="border-t border-[#202020] pt-2 font-mono text-[10.5px] text-[#777777]">
                              {run.logs.map((l, idx) => (
                                <div key={idx}>&gt; {l}</div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}
    </DashboardShell>
  );
}

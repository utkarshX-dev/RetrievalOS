"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Controls,
  Edge,
  MiniMap,
  Node,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { History, Play, RotateCcw, Sliders, X } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  StatusBadge,
} from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { Pipeline, PipelineStageInfo, PipelineVersion } from "@/types";

export default function PipelinePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [selectedStage, setSelectedStage] = useState<PipelineStageInfo | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const [chunkStrategy, setChunkStrategy] = useState("structure_aware");
  const [chunkSize, setChunkSize] = useState(800);
  const [chunkOverlap, setChunkOverlap] = useState(120);
  const [retrievalStrategy, setRetrievalStrategy] = useState("hybrid");
  const [topK, setTopK] = useState(5);
  const [reranking, setReranking] = useState(true);

  const { data, isLoading } = useQuery({
    queryKey: ["pipeline", projectId],
    queryFn: () =>
      api<{ pipeline: Pipeline; versions: PipelineVersion[] }>(
        `/api/v1/projects/${projectId}/pipeline`
      ),
  });

  const buildMut = useMutation({
    mutationFn: () =>
      api(`/api/v1/projects/${projectId}/pipeline/build`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Autonomous pipeline build completed");
      qc.invalidateQueries({ queryKey: ["pipeline", projectId] });
      qc.invalidateQueries({ queryKey: ["project", projectId] });
      qc.invalidateQueries({ queryKey: ["agents", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Build failed"),
  });

  const patchMut = useMutation({
    mutationFn: () =>
      api(`/api/v1/projects/${projectId}/pipeline/config`, {
        method: "PATCH",
        body: JSON.stringify({
          chunking_strategy: chunkStrategy,
          chunk_size: Number(chunkSize),
          chunk_overlap: Number(chunkOverlap),
          retrieval_strategy: retrievalStrategy,
          top_k: Number(topK),
          reranking_enabled: reranking,
        }),
      }),
    onSuccess: () => {
      toast.success("New pipeline version saved");
      setEditOpen(false);
      qc.invalidateQueries({ queryKey: ["pipeline", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Update failed"),
  });

  const rollbackMut = useMutation({
    mutationFn: (versionId: string) =>
      api(`/api/v1/projects/${projectId}/pipeline/rollback`, {
        method: "POST",
        body: JSON.stringify({ version_id: versionId }),
      }),
    onSuccess: () => {
      toast.success("Rolled back active pipeline version");
      qc.invalidateQueries({ queryKey: ["pipeline", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Rollback failed"),
  });

  const active = data?.pipeline?.active_version;
  const stages = active?.stages ?? [];
  const versions = data?.versions ?? [];

  const nodes: Node[] = stages.map((st, i) => ({
    id: st.id,
    position: { x: (i % 4) * 215, y: Math.floor(i / 4) * 125 },
    data: { label: `${String(i + 1).padStart(2, "0")} · ${st.name}` },
    style: {
      width: 185,
      background: selectedStage?.id === st.id ? "#1B1B1B" : "#101010",
      border: selectedStage?.id === st.id ? "1px solid #F4F4F4" : "1px solid #292929",
      color: "#F4F4F4",
      borderRadius: 5,
      fontSize: 11,
      padding: "10px 12px",
      fontFamily: "var(--font-inter), sans-serif",
    },
  }));

  const edges: Edge[] = stages.slice(0, -1).map((st, i) => ({
    id: `e-${st.id}`,
    source: st.id,
    target: stages[i + 1].id,
    style: { stroke: "#555555", strokeWidth: 1.2 },
    animated: st.category === "RETRIEVE",
  }));

  const openEditor = () => {
    if (active?.config) {
      setChunkStrategy(active.config.chunking_strategy);
      setChunkSize(active.config.chunk_size);
      setChunkOverlap(active.config.chunk_overlap);
      setRetrievalStrategy(active.config.retrieval_strategy);
      setTopK(active.config.top_k);
      setReranking(active.config.reranking_enabled);
    }
    setEditOpen(true);
  };

  return (
    <DashboardShell
      title="Pipeline"
      eyebrow="ARCHITECTURE & VERSIONING"
      projectId={projectId}
      actions={
        <div className="flex flex-wrap gap-2">
          {active && (
            <Button variant="secondary" size="sm" onClick={openEditor}>
              <Sliders size={14} /> Tune Config
            </Button>
          )}
          <Button size="sm" loading={buildMut.isPending} onClick={() => buildMut.mutate()}>
            <Play size={14} /> Run Autonomous Build
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Skeleton className="h-[460px] w-full" />
      ) : !active ? (
        <EmptyState
          title="No pipeline engineered yet"
          description="Trigger the Central Orchestrator and specialist agents to analyze your knowledge base and build a validated RAG pipeline version."
          action={
            <Button loading={buildMut.isPending} onClick={() => buildMut.mutate()}>
              <Play size={14} /> Build Pipeline Autonomously
            </Button>
          }
        />
      ) : (
        <>
          <Card className="mb-5 p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[14px] font-medium text-[#F4F4F4]">{active.label}</span>
                <StatusBadge status={active.lifecycle_state} />
              </div>
              <p className="mt-1 text-[12px] text-[#858585]">{active.reasoning}</p>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-[10px] text-[#A2A2A2]">
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2 py-1">{active.config.chunking_strategy}</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2 py-1">size {active.config.chunk_size}</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2 py-1">{active.config.retrieval_strategy}</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2 py-1">top_k={active.config.top_k}</span>
              <span className="rounded border border-[#202020] bg-[#0B0B0B] px-2 py-1">rerank={active.config.reranking_enabled ? "on" : "off"}</span>
            </div>
          </Card>

          <div className="relative h-[480px] w-full space-stars-bg overflow-hidden rounded-[14px] border-[3px] border-[#292929]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              onNodeClick={(_, node) => {
                const found = stages.find((s) => s.id === node.id) ?? null;
                setSelectedStage(found);
              }}
              onPaneClick={() => setSelectedStage(null)}
            >
              <Controls />
              <MiniMap nodeColor="#292929" maskColor="rgba(8,8,8,0.8)" />
            </ReactFlow>

            {selectedStage ? (
              <div className="absolute right-3 top-3 z-10 w-[300px] max-h-[calc(100%-24px)] overflow-y-auto rounded-[10px] border border-[#292929] bg-[#0B0B0B]/90 p-4 backdrop-blur-md shadow-xl">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[1px] text-[#777777]">
                    STAGE INSPECTOR
                  </span>
                  <button
                    onClick={() => setSelectedStage(null)}
                    className="rounded p-1 text-[#777777] hover:bg-[#1A1A1A] hover:text-[#F4F4F4]"
                    aria-label="Close stage inspector"
                  >
                    <X size={13} />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <StatusBadge status={selectedStage.status} />
                    <h3 className="mt-2 text-[15px] font-medium text-[#F4F4F4]">
                      {selectedStage.name}
                    </h3>
                    <div className="mt-0.5 font-mono text-[10px] text-[#777777]">
                      {selectedStage.category} · {selectedStage.duration_ms} ms
                    </div>
                  </div>
                  <div className="rounded border border-[#202020] bg-[#080808]/90 p-2.5 text-[12px] text-[#BDBDBD]">
                    {selectedStage.config_summary}
                  </div>
                  {selectedStage.agent_decision && (
                    <div>
                      <div className="mb-1 font-mono text-[9.5px] uppercase text-[#777777]">
                        Agent Decision
                      </div>
                      <p className="text-[12px] text-[#A2A2A2]">{selectedStage.agent_decision}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-[6px] border border-[#292929]/80 bg-[#0B0B0B]/75 px-3 py-1.5 backdrop-blur-sm">
                <span className="font-mono text-[10px] tracking-[0.8px] text-[#858585]">
                  STAGE INSPECTOR · Click any stage node to inspect configuration, timing &amp; agent decision
                </span>
              </div>
            )}
          </div>

          {/* Version History */}
          <Card className="mt-6 p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-[#202020] pb-3">
              <History size={14} className="text-[#A2A2A2]" />
              <h2 className="text-[14px] font-medium text-[#F4F4F4]">Pipeline Versions</h2>
            </div>
            <div className="divide-y divide-[#202020]">
              {versions.map((v) => (
                <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] text-[#777777]">v{v.version_number}</span>
                      <span className="text-[13px] font-medium text-[#F4F4F4]">{v.label}</span>
                      <StatusBadge status={v.lifecycle_state} />
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#777777]">
                      {new Date(v.created_at).toLocaleString()}
                      {v.metrics
                        ? ` · Recall@K ${(v.metrics.recall_at_k * 100).toFixed(1)}% · MRR ${v.metrics.mrr}`
                        : " · Not evaluated yet"}
                    </div>
                  </div>
                  {v.id !== active.id && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={rollbackMut.isPending}
                      onClick={() => rollbackMut.mutate(v.id)}
                    >
                      <RotateCcw size={12} /> Roll back
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Tune Pipeline Configuration"
        description="Saving creates a new validated pipeline version."
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Chunking Strategy</label>
              <Select value={chunkStrategy} onChange={(e) => setChunkStrategy(e.target.value)}>
                <option value="recursive">recursive</option>
                <option value="semantic">semantic</option>
                <option value="structure_aware">structure_aware</option>
                <option value="heading_based">heading_based</option>
                <option value="table_aware">table_aware</option>
                <option value="code_aware">code_aware</option>
                <option value="parent_child">parent_child</option>
                <option value="faq_aware">faq_aware</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Retrieval Strategy</label>
              <Select value={retrievalStrategy} onChange={(e) => setRetrievalStrategy(e.target.value)}>
                <option value="dense">dense</option>
                <option value="hybrid">hybrid</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Chunk Size (chars)</label>
              <Input type="number" min={200} max={4000} value={chunkSize} onChange={(e) => setChunkSize(Number(e.target.value))} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Chunk Overlap</label>
              <Input type="number" min={0} max={1000} value={chunkOverlap} onChange={(e) => setChunkOverlap(Number(e.target.value))} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Top-K</label>
              <Input type="number" min={1} max={20} value={topK} onChange={(e) => setTopK(Number(e.target.value))} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-[12.5px] text-[#F4F4F4]">
                <input
                  type="checkbox"
                  checked={reranking}
                  onChange={(e) => setReranking(e.target.checked)}
                />
                Enable reranking
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button loading={patchMut.isPending} onClick={() => patchMut.mutate()}>
              Save new version
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}

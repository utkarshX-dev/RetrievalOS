"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { Project, ProvidersResponse } from "@/types";

export default function NewProjectPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const { data: providers } = useQuery({
    queryKey: ["providers"],
    queryFn: () => api<ProvidersResponse>("/api/v1/settings/providers"),
  });

  const llmModels = providers?.available_llm_models ?? [
    { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile", provider: "groq" },
  ];
  const embModels = providers?.available_embedding_models ?? [
    { id: "llama-text-embed-v2", label: "Llama Text Embed v2 (Pinecone)", provider: "pinecone", dimensions: [1024, 768, 512] },
  ];

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [useCase, setUseCase] = useState("Internal Knowledge Assistant");
  const [llmModel, setLlmModel] = useState("llama-3.3-70b-versatile");
  const [embModel, setEmbModel] = useState("llama-text-embed-v2");
  const [embDims, setEmbDims] = useState(1024);
  const [qualityTarget, setQualityTarget] = useState<"balanced" | "high" | "maximum">("high");
  const [maxLatency, setMaxLatency] = useState(1200);
  const [costTarget, setCostTarget] = useState<"low" | "balanced" | "performance">("balanced");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedEmb = embModels.find((m) => m.id === embModel) ?? embModels[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ item: Project }>("/api/v1/projects", {
        method: "POST",
        body: JSON.stringify({
          name,
          description,
          use_case: useCase,
          llm_provider: "groq",
          llm_model: llmModel,
          embedding_provider: "pinecone",
          embedding_model: embModel,
          embedding_dimensions: Number(embDims),
          vector_db: "pinecone",
          constraints: {
            quality_target: qualityTarget,
            max_latency_ms: Number(maxLatency),
            cost_target: costTarget,
          },
        }),
      });
      toast.success("Project created");
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      router.push(`/projects/${res.item.id}/knowledge-base`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Create Project" eyebrow="NEW RAG SYSTEM">
      <form onSubmit={handleSubmit} className="max-w-[780px] space-y-6">
        {error && (
          <div className="rounded-[6px] border border-[#4A4A4A] bg-[#151515] px-4 py-3 text-[13px] text-[#F4F4F4]">
            {error}
          </div>
        )}

        <Card className="p-6 space-y-4">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-[15px] font-medium text-[#F4F4F4]">01 / Project Details</h2>
            <p className="mt-0.5 text-[12.5px] text-[#777777]">
              Defines workspace isolation, namespace, and product context.
            </p>
          </div>
          <div>
            <label htmlFor="p-name" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Project name *</label>
            <Input
              id="p-name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Engineering Docs"
            />
          </div>
          <div>
            <label htmlFor="p-usecase" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Use case</label>
            <Select id="p-usecase" value={useCase} onChange={(e) => setUseCase(e.target.value)}>
              <option>Internal Knowledge Assistant</option>
              <option>Customer Support Automation</option>
              <option>Technical Documentation Q&amp;A</option>
              <option>Policy &amp; Compliance Search</option>
              <option>Research Corpus Synthesis</option>
            </Select>
          </div>
          <div>
            <label htmlFor="p-desc" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Description</label>
            <Textarea
              id="p-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the documents and expected queries..."
            />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-[15px] font-medium text-[#F4F4F4]">02 / Model &amp; Vector Configuration</h2>
            <p className="mt-0.5 text-[12.5px] text-[#777777]">
              Managed through backend credentials — no per-user API keys required.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-llm" className="mb-1.5 block text-[12px] text-[#A2A2A2]">LLM Model (Groq)</label>
              <Select id="p-llm" value={llmModel} onChange={(e) => setLlmModel(e.target.value)}>
                {llmModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="p-emb" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Embedding Model (Pinecone)</label>
              <Select
                id="p-emb"
                value={embModel}
                onChange={(e) => {
                  const next = e.target.value;
                  setEmbModel(next);
                  const found = embModels.find((m) => m.id === next);
                  if (found && !found.dimensions.includes(embDims)) {
                    setEmbDims(found.dimensions[0]);
                  }
                }}
              >
                {embModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="p-dim" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Embedding Dimensions</label>
              <Select id="p-dim" value={embDims} onChange={(e) => setEmbDims(Number(e.target.value))}>
                {(selectedEmb?.dimensions ?? [1024]).map((d) => (
                  <option key={d} value={d}>
                    {d} dimensions
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-[#A2A2A2]">Vector Store</label>
              <Input value="Pinecone (isolated namespace)" disabled />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-[15px] font-medium text-[#F4F4F4]">03 / Optimization Constraints</h2>
            <p className="mt-0.5 text-[12.5px] text-[#777777]">
              Autonomous agents optimize chunking, top-K, and reranking against these targets.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="p-qual" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Quality Target</label>
              <Select id="p-qual" value={qualityTarget} onChange={(e) => setQualityTarget(e.target.value as "balanced" | "high" | "maximum")}>
                <option value="balanced">Balanced</option>
                <option value="high">High</option>
                <option value="maximum">Maximum</option>
              </Select>
            </div>
            <div>
              <label htmlFor="p-lat" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Max Latency (ms)</label>
              <Input
                id="p-lat"
                type="number"
                min={150}
                max={10000}
                value={maxLatency}
                onChange={(e) => setMaxLatency(Number(e.target.value))}
              />
            </div>
            <div>
              <label htmlFor="p-cost" className="mb-1.5 block text-[12px] text-[#A2A2A2]">Cost Preference</label>
              <Select id="p-cost" value={costTarget} onChange={(e) => setCostTarget(e.target.value as "low" | "balanced" | "performance")}>
                <option value="low">Low cost</option>
                <option value="balanced">Balanced</option>
                <option value="performance">Performance first</option>
              </Select>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Create &amp; Open Knowledge Base
          </Button>
        </div>
      </form>
    </DashboardShell>
  );
}

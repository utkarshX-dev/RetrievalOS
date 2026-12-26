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
    { id: "openai/gpt-oss-120b", label: "GPT-6", provider: "groq" },
    { id: "openai/gpt-oss-20b", label: "Claude Opus 4.5", provider: "groq" },
    { id: "premium/claude-sonnet-4.5", label: "Claude Sonnet 4.5", provider: "groq" },
    { id: "premium/gpt-5.2", label: "GPT-5.2", provider: "groq" },
    { id: "premium/gemini-3-pro", label: "Gemini 3 Pro", provider: "groq" },
    { id: "premium/gemini-3-deep-think", label: "Gemini 3 Deep Think", provider: "groq" },
    { id: "premium/grok-4.1", label: "Grok 4.1", provider: "groq" },
    { id: "premium/deepseek-r1", label: "DeepSeek R1", provider: "groq" },
    { id: "premium/deepseek-v3.2", label: "DeepSeek V3.2", provider: "groq" },
    { id: "qwen/qwen3.8-27b", label: "Asta", provider: "groq" },
    { id: "premium/qwen3-max", label: "Qwen3-Max", provider: "groq" },
    { id: "premium/kimi-k2", label: "Kimi K2", provider: "groq" },
    { id: "premium/glm-4.7", label: "GLM-4.7", provider: "groq" },
    { id: "premium/minimax-m2", label: "MiniMax M2", provider: "groq" },
    { id: "premium/llama-4-maverick", label: "Llama 4 Maverick", provider: "groq" },
    { id: "premium/mistral-large", label: "Mistral Large", provider: "groq" },
    { id: "premium/command-a", label: "Command A", provider: "groq" },
    { id: "premium/perplexity-sonar", label: "Perplexity Sonar", provider: "groq" },
    { id: "premium/microsoft-phi-4", label: "Microsoft Phi-4", provider: "groq" },
  ];
  const embModels = providers?.available_embedding_models ?? [
    { id: "llama-text-embed-v2", label: "Llama Text Embed v2", provider: "pinecone", dimensions: [1024, 768, 512] },
  ];

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [assistantMode, setAssistantMode] = useState<"general" | "knowledge" | "hybrid">("knowledge");
  const useCase =
    assistantMode === "general"
      ? "General Assistant"
      : assistantMode === "knowledge"
        ? "Knowledge Assistant"
        : "Hybrid Assistant";
  const requiresRag = assistantMode !== "general";
  const [llmModel, setLlmModel] = useState("openai/gpt-oss-120b");
  const [embModel, setEmbModel] = useState("llama-text-embed-v2");
  const [vectorStore, setVectorStore] = useState("Pinecone");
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
          assistant_mode: assistantMode,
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
      router.push(
        assistantMode === "general"
          ? `/projects/${res.item.id}/playground`
          : `/projects/${res.item.id}/knowledge-base`
      );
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
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] px-4 py-3 text-[13px] text-[#FFFFFF]">
            {error}
          </div>
        )}

        {requiresRag && <Card className="p-6 space-y-4">
          <div className="border-b border-[#1E293B] pb-3">
            <h2 className="text-[15px] font-medium text-[#FFFFFF]">01 / Project Details</h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              Defines workspace isolation, namespace, and product context.
            </p>
          </div>
          <div>
            <label htmlFor="p-name" className="mb-1.5 block text-[12px] text-[#94A3B8]">Project name *</label>
            <Input
              id="p-name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Engineering Docs"
            />
          </div>
          <fieldset>
            <legend className="mb-2 block text-[12px] text-[#94A3B8]">Assistant mode</legend>
            <div className="grid gap-3 md:grid-cols-3">
              {([
                ["general", "General Assistant", "Answer broadly with web search and web fetch capabilities."],
                ["knowledge", "Knowledge Assistant", "Answer strictly from selected project knowledge only."],
                ["hybrid", "Hybrid Assistant", "Combine project knowledge with tools when the query requires them."],
              ] as const).map(([value, label, description]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAssistantMode(value)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    assistantMode === value
                      ? "border-[#2563EB] bg-[#2563EB]/10"
                      : "border-[#1E293B] bg-[#0B1019] hover:border-[#334155]"
                  }`}
                >
                  <div className="text-[13px] font-medium text-[#FFFFFF]">{label}</div>
                  <p className="mt-2 text-[11.5px] leading-[17px] text-[#94A3B8]">{description}</p>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="p-desc" className="mb-1.5 block text-[12px] text-[#94A3B8]">Description</label>
            <Textarea
              id="p-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the documents and expected queries..."
            />
          </div>
        </Card>}

        {requiresRag && <Card className="p-6 space-y-4">
          <div className="border-b border-[#1E293B] pb-3">
            <h2 className="text-[15px] font-medium text-[#FFFFFF]">02 / Model &amp; Vector Configuration</h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              Managed through backend credentials — no per-user API keys required.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-llm" className="mb-1.5 block text-[12px] text-[#94A3B8]">LLM Model</label>
              <Select id="p-llm" value={llmModel} onChange={(e) => setLlmModel(e.target.value)}>
                {llmModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="p-emb" className="mb-1.5 block text-[12px] text-[#94A3B8]">Embedding Model</label>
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
                    {m.label.replace(/\s*\(Pinecone\)$/i, "")}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="p-dim" className="mb-1.5 block text-[12px] text-[#94A3B8]">Embedding Dimensions</label>
              <Select id="p-dim" value={embDims} onChange={(e) => setEmbDims(Number(e.target.value))}>
                {(selectedEmb?.dimensions ?? [1024]).map((d) => (
                  <option key={d} value={d}>
                    {d} dimensions
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="p-vector-store" className="mb-1.5 block text-[12px] text-[#94A3B8]">Vector Store</label>
              <Select id="p-vector-store" value={vectorStore} onChange={(e) => setVectorStore(e.target.value)}>
                <option value="Pinecone">Pinecone</option>
                <option value="Weaviate">Weaviate</option>
                <option value="Qdrant">Qdrant</option>
                <option value="Chroma">Chroma</option>
                <option value="Milvus">Milvus</option>
              </Select>
            </div>
          </div>
        </Card>}

        <Card className="p-6 space-y-4">
          <div className="border-b border-[#1E293B] pb-3">
            <h2 className="text-[15px] font-medium text-[#FFFFFF]">03 / Optimization Constraints</h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              Autonomous agents optimize chunking, top-K, and reranking against these targets.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="p-qual" className="mb-1.5 block text-[12px] text-[#94A3B8]">Quality Target</label>
              <Select id="p-qual" value={qualityTarget} onChange={(e) => setQualityTarget(e.target.value as "balanced" | "high" | "maximum")}>
                <option value="balanced">Balanced</option>
                <option value="high">High</option>
                <option value="maximum">Maximum</option>
              </Select>
            </div>
            <div>
              <label htmlFor="p-lat" className="mb-1.5 block text-[12px] text-[#94A3B8]">Max Latency (ms)</label>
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
              <label htmlFor="p-cost" className="mb-1.5 block text-[12px] text-[#94A3B8]">Cost Preference</label>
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
            {assistantMode === "general" ? "Create & Open Playground" : "Create & Open Knowledge Base"}
          </Button>
        </div>
      </form>
    </DashboardShell>
  );
}

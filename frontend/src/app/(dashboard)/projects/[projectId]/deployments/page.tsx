"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Copy,
  ExternalLink,
  Pause,
  Play,
  Plus,
  Rocket,
  ShieldOff,
} from "lucide-react";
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
import type { Deployment, DeploymentAccessMode, PipelineVersion } from "@/types";

export default function DeploymentsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [accessMode, setAccessMode] = useState<DeploymentAccessMode>("shareable");
  const [password, setPassword] = useState("");
  const [rateLimit, setRateLimit] = useState(30);
  const [versionId, setVersionId] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["deployments", projectId],
    queryFn: () => api<{ items: Deployment[] }>(`/api/v1/projects/${projectId}/deployments`),
  });

  const { data: versionsData } = useQuery({
    queryKey: ["pipeline-versions", projectId],
    queryFn: () => api<{ items: PipelineVersion[] }>(`/api/v1/projects/${projectId}/pipeline/versions`),
  });

  const createMut = useMutation({
    mutationFn: () =>
      api(`/api/v1/projects/${projectId}/deployments`, {
        method: "POST",
        body: JSON.stringify({
          name,
          slug: slug || undefined,
          access_mode: accessMode,
          password: accessMode === "password" ? password : undefined,
          rate_limit_per_min: Number(rateLimit),
          pipeline_version_id: versionId || undefined,
        }),
      }),
    onSuccess: () => {
      toast.success("Deployment created in testing mode");
      setOpen(false);
      setName("");
      setSlug("");
      setPassword("");
      qc.invalidateQueries({ queryKey: ["deployments", projectId] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to create deployment"),
  });

  const actionMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "publish" | "pause" | "resume" | "revoke" }) =>
      api(`/api/v1/deployments/${id}/${action}`, { method: "POST" }),
    onSuccess: (_, vars) => {
      toast.success(`Deployment ${vars.action}ed`);
      qc.invalidateQueries({ queryKey: ["deployments", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Action failed"),
  });

  const deps = data?.items ?? [];

  return (
    <DashboardShell
      title="Deployments"
      eyebrow="HOSTED CHATBOTS & API"
      projectId={projectId}
      actions={
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus size={14} /> New Deployment
        </Button>
      }
    >
      {isLoading ? (
        <Skeleton className="h-52 w-full" />
      ) : deps.length === 0 ? (
        <EmptyState
          icon={Rocket}
          title="No deployments yet"
          description="Publish your engineered RAG pipeline as a hosted chatbot URL with configurable access control and rate limits."
          action={<Button onClick={() => setOpen(true)}><Plus size={14} /> Create Deployment</Button>}
        />
      ) : (
        <div className="space-y-4">
          {deps.map((d) => (
            <Card key={d.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#202020] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-[17px] font-medium text-[#F4F4F4]">{d.name}</h2>
                    <StatusBadge status={d.status} />
                    <span className="rounded border border-[#292929] bg-[#0B0B0B] px-2 py-0.5 font-mono text-[9.5px] uppercase text-[#A2A2A2]">
                      {d.access_mode}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono text-[10.5px] text-[#777777]">
                    Pipeline: {d.pipeline_label} · {d.rate_limit_per_min} req/min · {d.total_queries} queries
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {d.status === "TESTING" && (
                    <Button size="sm" onClick={() => actionMut.mutate({ id: d.id, action: "publish" })}>
                      <Play size={12} /> Publish
                    </Button>
                  )}
                  {d.status === "PUBLISHED" && (
                    <Button variant="secondary" size="sm" onClick={() => actionMut.mutate({ id: d.id, action: "pause" })}>
                      <Pause size={12} /> Pause
                    </Button>
                  )}
                  {d.status === "PAUSED" && (
                    <Button size="sm" onClick={() => actionMut.mutate({ id: d.id, action: "resume" })}>
                      <Play size={12} /> Resume
                    </Button>
                  )}
                  {d.status !== "REVOKED" && (
                    <Button variant="danger" size="sm" onClick={() => actionMut.mutate({ id: d.id, action: "revoke" })}>
                      <ShieldOff size={12} /> Revoke
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded border border-[#202020] bg-[#0B0B0B] p-3">
                  <div className="mb-1 font-mono text-[9.5px] text-[#777777]">HOSTED CHATBOT URL</div>
                  <div className="flex items-center justify-between gap-2">
                    <code className="truncate font-mono text-[11.5px] text-[#F4F4F4]">/chat/{d.slug}</code>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(d.chatbot_url);
                          toast.success("Copied URL");
                        }}
                        className="rounded border border-[#292929] p-1 text-[#A2A2A2] hover:text-[#F4F4F4]"
                        title="Copy full URL"
                      >
                        <Copy size={12} />
                      </button>
                      <Link
                        href={`/chat/${d.slug}`}
                        target="_blank"
                        className="rounded border border-[#292929] p-1 text-[#A2A2A2] hover:text-[#F4F4F4]"
                        title="Open hosted chatbot"
                      >
                        <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="rounded border border-[#202020] bg-[#0B0B0B] p-3">
                  <div className="mb-1 font-mono text-[9.5px] text-[#777777]">API ENDPOINT</div>
                  <div className="flex items-center justify-between gap-2">
                    <code className="truncate font-mono text-[11.5px] text-[#F4F4F4]">POST {d.api_endpoint}</code>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(d.api_endpoint);
                        toast.success("Copied endpoint");
                      }}
                      className="rounded border border-[#292929] p-1 text-[#A2A2A2] hover:text-[#F4F4F4]"
                      title="Copy endpoint"
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create Deployment"
        description="Starts in TESTING stage so you can verify before publishing."
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-[12px] text-[#A2A2A2]">Deployment Name *</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Support Assistant" />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#A2A2A2]">URL Slug (optional)</label>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="acme-support" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Access Mode</label>
              <Select value={accessMode} onChange={(e) => setAccessMode(e.target.value as DeploymentAccessMode)}>
                <option value="private">Private testing</option>
                <option value="shareable">Shareable URL</option>
                <option value="password">Password-protected</option>
                <option value="public">Public access</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Rate Limit (req/min)</label>
              <Input type="number" min={1} max={600} value={rateLimit} onChange={(e) => setRateLimit(Number(e.target.value))} />
            </div>
          </div>
          {accessMode === "password" && (
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Access Password *</label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 4 characters" />
            </div>
          )}
          {(versionsData?.items?.length ?? 0) > 0 && (
            <div>
              <label className="mb-1 block text-[12px] text-[#A2A2A2]">Pipeline Version</label>
              <Select value={versionId} onChange={(e) => setVersionId(e.target.value)}>
                <option value="">Active version (default)</option>
                {versionsData?.items.map((v) => (
                  <option key={v.id} value={v.id}>
                    v{v.version_number} · {v.label}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button loading={createMut.isPending} onClick={() => createMut.mutate()}>
              Create Deployment
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}

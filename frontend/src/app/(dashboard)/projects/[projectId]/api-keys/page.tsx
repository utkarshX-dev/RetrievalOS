"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, KeyRound, Plus, Trash2 } from "lucide-react";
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
import { api, API_URL } from "@/lib/api";
import type { ApiKeyRecord } from "@/types";

export default function ProjectApiKeysPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [rateLimit, setRateLimit] = useState(60);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["api-keys", projectId],
    queryFn: () => api<{ items: ApiKeyRecord[] }>(`/api/v1/projects/${projectId}/api-keys`),
  });

  const createMut = useMutation({
    mutationFn: () =>
      api<{ item: ApiKeyRecord; secret_key: string }>(`/api/v1/projects/${projectId}/api-keys`, {
        method: "POST",
        body: JSON.stringify({ name, rate_limit_per_min: Number(rateLimit) }),
      }),
    onSuccess: (res) => {
      setCreateOpen(false);
      setName("");
      setRevealedSecret(res.secret_key);
      qc.invalidateQueries({ queryKey: ["api-keys", projectId] });
      toast.success("API key created");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to create key"),
  });

  const revokeMut = useMutation({
    mutationFn: (id: string) => api(`/api/v1/api-keys/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("API key revoked");
      qc.invalidateQueries({ queryKey: ["api-keys", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Revoke failed"),
  });

  const keys = data?.items ?? [];

  return (
    <DashboardShell
      title="API Keys"
      eyebrow="AUTHENTICATION"
      projectId={projectId}
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={14} /> Generate API Key
        </Button>
      }
    >
      <Card className="mb-5 p-4 font-mono text-[11px] text-[#A2A2A2]">
        <div className="mb-1 text-[9.5px] tracking-[0.9px] text-[#777777]">EXAMPLE REQUEST</div>
        <pre className="overflow-x-auto text-[#F4F4F4]">{`curl -X POST ${API_URL}/v1/query \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ro_live_YOUR_KEY" \\
  -d '{"query": "Summarize key findings"}'`}</pre>
      </Card>

      {isLoading ? (
        <Skeleton className="h-44 w-full" />
      ) : keys.length === 0 ? (
        <EmptyState
          icon={KeyRound}
          title="No API keys yet"
          description="Generate a project-scoped API key to query this pipeline programmatically via POST /v1/query. Keys are SHA-256 hashed at rest."
          action={<Button onClick={() => setCreateOpen(true)}><Plus size={14} /> Generate Key</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-[12.5px]">
            <thead className="border-b border-[#292929] bg-[#0B0B0B] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Prefix</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Rate Limit</th>
                <th className="px-4 py-3">Requests</th>
                <th className="px-4 py-3">Last Used</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#202020]">
              {keys.map((k) => (
                <tr key={k.id}>
                  <td className="px-4 py-3.5 font-medium text-[#F4F4F4]">{k.name}</td>
                  <td className="px-4 py-3.5 font-mono text-[#A2A2A2]">{k.prefix}…</td>
                  <td className="px-4 py-3.5"><StatusBadge status={k.revoked ? "REVOKED" : "ACTIVE"} /></td>
                  <td className="px-4 py-3.5 font-mono text-[#A2A2A2]">{k.rate_limit_per_min}/min</td>
                  <td className="px-4 py-3.5 font-mono text-[#F4F4F4]">{k.request_count}</td>
                  <td className="px-4 py-3.5 font-mono text-[10.5px] text-[#777777]">
                    {k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "Never"}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {!k.revoked && (
                      <button
                        onClick={() => revokeMut.mutate(k.id)}
                        className="rounded border border-[#292929] p-1.5 text-[#777777] hover:border-[#4A4A4A] hover:text-[#F4F4F4]"
                        title="Revoke API key"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Generate API Key">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-[12px] text-[#A2A2A2]">Key Name *</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Production Backend" />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#A2A2A2]">Rate Limit (requests/min)</label>
            <Input type="number" min={1} max={1000} value={rateLimit} onChange={(e) => setRateLimit(Number(e.target.value))} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button loading={createMut.isPending} onClick={() => createMut.mutate()}>
              Create Key
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!revealedSecret}
        onClose={() => setRevealedSecret(null)}
        title="Save your API key"
        description="For security, this secret key will not be shown again."
      >
        <div className="rounded-[5px] border border-[#353535] bg-[#080808] p-3 font-mono text-[12px] break-all text-[#F4F4F4]">
          {revealedSecret}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              if (revealedSecret) navigator.clipboard.writeText(revealedSecret);
              toast.success("Copied secret key");
            }}
          >
            <Copy size={13} /> Copy Key
          </Button>
          <Button onClick={() => setRevealedSecret(null)}>Done</Button>
        </div>
      </Modal>
    </DashboardShell>
  );
}

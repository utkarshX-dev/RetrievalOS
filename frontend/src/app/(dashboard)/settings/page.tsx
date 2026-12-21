"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, StatusBadge } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers";
import { api } from "@/lib/api";
import type { ProvidersResponse } from "@/types";

export default function SettingsPage() {
  const { user, workspace, refreshUser } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState(user?.name ?? "");
  const [wsName, setWsName] = useState(workspace?.name ?? "");
  const [saving, setSaving] = useState(false);

  const { data: providers } = useQuery({
    queryKey: ["providers"],
    queryFn: () => api<ProvidersResponse>("/api/v1/settings/providers"),
  });

  const { data: usage } = useQuery({
    queryKey: ["usage-settings"],
    queryFn: () =>
      api<{ projects: number; documents: number; chunks: number; queries: number; tokens: number; estimated_cost_usd: number }>(
        "/api/v1/settings/usage"
      ),
  });

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (name.trim()) {
        await api("/api/v1/auth/me", { method: "PATCH", body: JSON.stringify({ name }) });
      }
      if (workspace && wsName.trim()) {
        await api(`/api/v1/workspaces/${workspace.id}`, {
          method: "PATCH",
          body: JSON.stringify({ name: wsName }),
        });
      }
      await refreshUser();
      qc.invalidateQueries({ queryKey: ["providers"] });
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Settings" eyebrow="PREFERENCES">
      <div className="max-w-[860px] space-y-6">
        {/* Provider Status */}
        <Card className="p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
            <div>
              <h2 className="text-[15px] font-medium text-[#F4F4F4]">Provider Configuration</h2>
              <p className="mt-0.5 text-[12px] text-[#777777]">
                Credentials are supplied exclusively via backend environment variables. Secret values are never displayed.
              </p>
            </div>
            <StatusBadge status={providers?.mode === "live" ? "LIVE MODE" : "MOCK MODE"} />
          </div>

          <div className="divide-y divide-[#202020]">
            {(providers?.providers ?? []).map((p) => (
              <div key={p.key} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                <div>
                  <div className="text-[13.5px] font-medium text-[#F4F4F4]">{p.name}</div>
                  <p className="mt-0.5 text-[12px] text-[#777777]">{p.detail}</p>
                  <div className="mt-1.5 font-mono text-[10px] text-[#666666]">
                    ENV: {p.env_vars.join(", ")}
                  </div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </Card>

        {/* Usage Summary */}
        <Card className="p-6">
          <h2 className="mb-4 border-b border-[#202020] pb-3 text-[15px] font-medium text-[#F4F4F4]">
            Workspace Usage
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ["Projects", usage?.projects ?? 0],
              ["Documents", usage?.documents ?? 0],
              ["Chunks", usage?.chunks ?? 0],
              ["Queries", usage?.queries ?? 0],
              ["Tokens", (usage?.tokens ?? 0).toLocaleString()],
              ["Est. Cost", `$${(usage?.estimated_cost_usd ?? 0).toFixed(4)}`],
            ].map(([k, v]) => (
              <div key={String(k)} className="rounded border border-[#202020] bg-[#0B0B0B] p-3">
                <div className="font-mono text-[9.5px] uppercase text-[#777777]">{k}</div>
                <div className="mt-1 text-[16px] font-medium text-[#F4F4F4]">{v}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Profile & Workspace */}
        <Card className="p-6">
          <h2 className="mb-4 border-b border-[#202020] pb-3 text-[15px] font-medium text-[#F4F4F4]">
            Profile &amp; Workspace
          </h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] text-[#A2A2A2]">Your Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] text-[#A2A2A2]">Email</label>
                <Input value={user?.email ?? ""} disabled />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] text-[#A2A2A2]">Workspace Name</label>
                <Input value={wsName} onChange={(e) => setWsName(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardShell>
  );
}

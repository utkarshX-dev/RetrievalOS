"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, FolderKanban, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  Button,
  Card,
  EmptyState,
  Input,
  LinkButton,
  Modal,
  Select,
  Skeleton,
  StatusBadge,
} from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function ProjectsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["projects", search, status],
    queryFn: () =>
      api<{ items: Project[] }>(
        `/api/v1/projects?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/v1/projects/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Project deleted");
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Delete failed"),
  });

  return (
    <DashboardShell
      title="Projects"
      eyebrow="WORKSPACE"
      actions={
        <LinkButton href="/projects/new" size="sm">
          <Plus size={14} /> Create Project
        </LinkButton>
      }
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or description..."
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="sm:w-[180px]"
          aria-label="Filter by status"
        >
          <option value="ALL">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="READY">Ready</option>
          <option value="FAILED">Failed</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : !data?.items?.length ? (
        <EmptyState
          icon={FolderKanban}
          title="No matching projects"
          description="Bring in project knowledge, configure an assistant, and build a system you can evaluate, deploy, and monitor."
          action={<LinkButton href="/projects/new" size="sm" arrow>Create Project</LinkButton>}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.items.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between p-5 transition-colors hover:border-[#334155]">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/projects/${p.id}`}
                    className="text-[17px] font-medium tracking-[-0.3px] text-[#FFFFFF] hover:underline"
                  >
                    {p.name}
                  </Link>
                  <StatusBadge status={p.pipeline_status} />
                </div>
                <p className="mt-2 line-clamp-2 text-[13px] leading-[19px] text-[#94A3B8]">
                  {p.description || p.use_case || "RAG engineering project"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] text-[#94A3B8]">
                  <span className="rounded border border-[#1E293B] bg-[#111827] px-2 py-0.5">{p.llm_model}</span>
                  <span className="rounded border border-[#1E293B] bg-[#111827] px-2 py-0.5">{p.embedding_model} ({p.embedding_dimensions}d)</span>
                  <span className="rounded border border-[#1E293B] bg-[#111827] px-2 py-0.5">target: {p.constraints?.quality_target}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#1E293B] pt-3.5">
                <div className="font-mono text-[10px] text-[#64748B]">
                  {p.document_count} docs · {p.chunk_count} chunks · {p.query_count} queries
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="rounded border border-transparent p-1.5 text-[#64748B] hover:border-[#1E293B] hover:text-[#FFFFFF]"
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                  <LinkButton href={`/projects/${p.id}`} variant="secondary" size="sm">
                    Open <ArrowUpRight size={13} />
                  </LinkButton>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete project?"
        description={`This permanently removes '${deleteTarget?.name}', all uploaded files, chunks, vectors, experiments, deployments, and logs.`}
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
          >
            Delete permanently
          </Button>
        </div>
      </Modal>
    </DashboardShell>
  );
}

"use client";

import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  Button,
  Card,
  EmptyState,
  Modal,
  Skeleton,
  StatusBadge,
} from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type {
  ChunkRecord,
  DocumentRecord,
  DocumentSection,
  DocumentVersionDiff,
} from "@/types";

interface DocDetailResponse {
  item: DocumentRecord;
  extracted_text: string;
  sections: DocumentSection[];
  chunks: ChunkRecord[];
  versions: DocumentVersionDiff[];
}

export default function KnowledgeBasePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateInputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [inspectDocId, setInspectDocId] = useState<string | null>(null);
  const [inspectTab, setInspectTab] = useState<"chunks" | "sections" | "text" | "versions">("chunks");
  const [updateTargetId, setUpdateTargetId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["documents", projectId],
    queryFn: () => api<{ items: DocumentRecord[] }>(`/api/v1/projects/${projectId}/documents`),
    refetchInterval: (q) => {
      const items = q.state.data?.items ?? [];
      return items.some((d) =>
        ["UPLOADED", "EXTRACTING", "ANALYZING", "CHUNKING", "EMBEDDING", "INDEXING", "UPDATING"].includes(d.status)
      )
        ? 1200
        : false;
    },
  });

  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ["document-detail", inspectDocId],
    queryFn: () => api<DocDetailResponse>(`/api/v1/documents/${inspectDocId}`),
    enabled: !!inspectDocId,
  });

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setUploading(true);
    let success = 0;
    for (const file of Array.from(fileList)) {
      const form = new FormData();
      form.append("file", file);
      try {
        await api(`/api/v1/projects/${projectId}/documents`, {
          method: "POST",
          body: form,
        });
        success++;
      } catch (err) {
        toast.error(`${file.name}: ${err instanceof Error ? err.message : "Upload failed"}`);
      }
    }
    if (success > 0) {
      toast.success(`Queued ${success} document${success > 1 ? "s" : ""} for ingestion`);
      qc.invalidateQueries({ queryKey: ["documents", projectId] });
      qc.invalidateQueries({ queryKey: ["project", projectId] });
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleVersionUpdate = async (fileList: FileList | null) => {
    if (!fileList?.[0] || !updateTargetId) return;
    const form = new FormData();
    form.append("file", fileList[0]);
    try {
      const res = await api<{ status: string; message?: string }>(
        `/api/v1/documents/${updateTargetId}/versions`,
        { method: "POST", body: form }
      );
      if (res.status === "unchanged") {
        toast.info(res.message ?? "File unchanged; no reprocessing required.");
      } else {
        toast.success("Incremental document update queued");
      }
      qc.invalidateQueries({ queryKey: ["documents", projectId] });
      if (inspectDocId === updateTargetId) {
        qc.invalidateQueries({ queryKey: ["document-detail", inspectDocId] });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdateTargetId(null);
      if (updateInputRef.current) updateInputRef.current.value = "";
    }
  };

  const reprocessMut = useMutation({
    mutationFn: (docId: string) => api(`/api/v1/documents/${docId}/reprocess`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Reprocessing queued");
      qc.invalidateQueries({ queryKey: ["documents", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Reprocess failed"),
  });

  const deleteMut = useMutation({
    mutationFn: (docId: string) => api(`/api/v1/documents/${docId}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Document and vectors deleted");
      qc.invalidateQueries({ queryKey: ["documents", projectId] });
      qc.invalidateQueries({ queryKey: ["project", projectId] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Delete failed"),
  });

  const docs = data?.items ?? [];

  return (
    <DashboardShell
      title="Knowledge Base"
      eyebrow="DOCUMENTS & INGESTION"
      projectId={projectId}
      actions={
        <Button size="sm" loading={uploading} onClick={() => fileInputRef.current?.click()}>
          <Upload size={14} /> Upload Files
        </Button>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.txt,.md,.csv"
        className="hidden"
        onChange={(e) => uploadFiles(e.target.files)}
      />
      <input
        ref={updateInputRef}
        type="file"
        accept=".pdf,.docx,.txt,.md,.csv"
        className="hidden"
        onChange={(e) => handleVersionUpdate(e.target.files)}
      />

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          uploadFiles(e.dataTransfer.files);
        }}
        className={`mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed px-5 py-6 transition-all sm:flex-row sm:items-center ${
          drag
            ? "border-[#60A5FA] bg-[#2563EB]/[0.08]"
            : "border-[#334155] bg-[#111827] hover:border-[#2563EB]/50"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#2563EB]/25 bg-[#2563EB]/10 text-[#60A5FA]">
            <UploadCloud size={20} />
          </div>
          <div>
            <div className="text-[15px] font-semibold text-[#FFFFFF]">
              Drop documents to ingest into this project
            </div>
            <p className="mt-1 text-[12px] text-[#94A3B8]">
              PDF · DOCX · TXT · MD · CSV — up to 50 MB · SHA-256 protected
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          size="sm"
          className="shrink-0"
          loading={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          Choose files
        </Button>
      </div>

      {/* Document Table */}
      {isLoading ? (
        <Skeleton className="h-44 w-full" />
      ) : docs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents uploaded"
          description="Upload your first PDF, Markdown, DOCX, TXT, or CSV file to trigger parsing, structural analysis, chunking, embedding, and indexing."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12.5px]">
            <thead className="border-b border-[#1E293B] bg-[#111827] font-mono text-[10px] uppercase tracking-[0.7px] text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ver</th>
                <th className="px-4 py-3">Sections</th>
                <th className="px-4 py-3">Chunks</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Storage</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#111827]">
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[#FFFFFF]">{doc.filename}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#64748B]">
                      {doc.file_type.toUpperCase()} · {doc.error ? `Error: ${doc.error}` : doc.current_stage}
                    </div>
                    {doc.progress > 0 && doc.progress < 100 && (
                      <div className="mt-1.5 h-1 w-40 rounded bg-[#1E293B]">
                        <div className="h-full rounded bg-[#CBD5E1] transition-all" style={{ width: `${doc.progress}%` }} />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={doc.status} /></td>
                  <td className="px-4 py-3.5 font-mono text-[#94A3B8]">v{doc.version}</td>
                  <td className="px-4 py-3.5 font-mono text-[#94A3B8]">{doc.section_count}</td>
                  <td className="px-4 py-3.5 font-mono text-[#FFFFFF]">{doc.chunk_count}</td>
                  <td className="px-4 py-3.5 font-mono text-[#64748B]">{Math.max(1, Math.round(doc.size_bytes / 1024))} KB</td>
                  <td className="px-4 py-3.5 font-mono text-[10px] uppercase text-[#64748B]">{doc.storage_backend}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setInspectDocId(doc.id);
                          setInspectTab("chunks");
                        }}
                        className="rounded border border-[#1E293B] p-1.5 text-[#94A3B8] hover:border-[#334155] hover:text-[#FFFFFF]"
                        title="Inspect document & chunks"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        onClick={() => {
                          setUpdateTargetId(doc.id);
                          updateInputRef.current?.click();
                        }}
                        className="rounded border border-[#1E293B] p-1.5 text-[#94A3B8] hover:border-[#334155] hover:text-[#FFFFFF]"
                        title="Upload new version (incremental update)"
                      >
                        <Upload size={13} />
                      </button>
                      <button
                        onClick={() => reprocessMut.mutate(doc.id)}
                        className="rounded border border-[#1E293B] p-1.5 text-[#94A3B8] hover:border-[#334155] hover:text-[#FFFFFF]"
                        title="Reprocess document"
                      >
                        <RefreshCw size={13} />
                      </button>
                      <button
                        onClick={() => deleteMut.mutate(doc.id)}
                        className="rounded border border-[#1E293B] p-1.5 text-[#64748B] hover:border-[#334155] hover:text-[#FFFFFF]"
                        title="Delete document"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Inspect Modal */}
      <Modal
        open={!!inspectDocId}
        onClose={() => setInspectDocId(null)}
        title={detail?.item?.filename ?? "Document Inspector"}
        description={
          detail?.item?.analysis
            ? `Analysis: ${detail.item.analysis.summary} · Recommended: ${detail.item.analysis.recommended_strategy}`
            : "Extracted content, chunks, sections, and incremental version history"
        }
        maxWidth="max-w-[820px]"
      >
        <div className="mb-4 flex gap-1 border-b border-[#1E293B]">
          {(["chunks", "sections", "text", "versions"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setInspectTab(tab)}
              className={`border-b-2 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.7px] ${inspectTab === tab
                ? "border-[#FFFFFF] text-[#FFFFFF]"
                : "border-transparent text-[#64748B] hover:text-[#94A3B8]"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="max-h-[460px] overflow-y-auto space-y-3 pr-1">
          {detailLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : inspectTab === "chunks" ? (
            (detail?.chunks ?? []).map((ch) => (
              <div key={ch.id} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3.5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#94A3B8]">
                  <span>#{ch.chunk_index} · {ch.heading_path}</span>
                  <span>{ch.token_count} tok · {ch.chunking_strategy}</span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-[12.5px] leading-[19px] text-[#94A3B8]">
                  {ch.text}
                </pre>
              </div>
            ))
          ) : inspectTab === "sections" ? (
            (detail?.sections ?? []).map((sec) => (
              <div key={sec.id} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#94A3B8]">
                  <span>{sec.heading_path}</span>
                  <span className="uppercase">{sec.section_type}</span>
                </div>
                <p className="whitespace-pre-wrap text-[12.5px] leading-[19px] text-[#94A3B8]">
                  {sec.content}
                </p>
              </div>
            ))
          ) : inspectTab === "text" ? (
            <pre className="whitespace-pre-wrap rounded-lg border border-[#1E293B] bg-[#111827] p-4 font-mono text-[11.5px] leading-[19px] text-[#94A3B8]">
              {detail?.extracted_text || "No extracted text available."}
            </pre>
          ) : (
            (detail?.versions ?? []).map((v) => (
              <div key={v.version} className="rounded-lg border border-[#1E293B] bg-[#111827] p-3.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#FFFFFF]">Version v{v.version}</span>
                  <StatusBadge status={v.status} />
                </div>
                <div className="mt-1.5 text-[#64748B]">{v.reason}</div>
                <div className="mt-2 flex flex-wrap gap-4 text-[10px] text-[#94A3B8]">
                  <span>unchanged: {v.unchanged_sections}</span>
                  <span>changed: {v.changed_sections}</span>
                  <span>added: {v.added_sections}</span>
                  <span>removed: {v.removed_sections}</span>
                  <span className="text-[#FFFFFF]">reused chunks: {v.reused_chunks}</span>
                  <span>re-embedded: {v.reembedded_chunks}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </DashboardShell>
  );
}

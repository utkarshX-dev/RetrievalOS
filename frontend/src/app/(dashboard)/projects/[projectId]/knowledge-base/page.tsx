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
        className={`mb-6 flex flex-col items-start justify-between gap-4 rounded-[8px] border-2 px-5 py-6 shadow-[5px_5px_0px_#000000] transition-all sm:flex-row sm:items-center ${
          drag
            ? "border-[#FFE600] bg-gradient-to-r from-[#1D1C10] via-[#15140C] to-[#211F0D]"
            : "border-[#FFE600]/65 bg-gradient-to-r from-[#141410] via-[#101010] to-[#17160C]"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-[#FFE600] bg-[#FFE600] text-[#080808] shadow-[3px_3px_0px_#000000]">
            <UploadCloud size={20} />
          </div>
          <div>
            <div className="text-[15px] font-semibold text-[#F4F4F4]">
              Drop documents to ingest into this project
            </div>
            <p className="mt-1 text-[12px] text-[#9A9A9A]">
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
            <thead className="border-b border-[#292929] bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-[0.7px] text-[#777777]">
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
            <tbody className="divide-y divide-[#202020]">
              {docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#111111]">
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[#F4F4F4]">{doc.filename}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#666666]">
                      {doc.file_type.toUpperCase()} · {doc.error ? `Error: ${doc.error}` : doc.current_stage}
                    </div>
                    {doc.progress > 0 && doc.progress < 100 && (
                      <div className="mt-1.5 h-1 w-40 rounded bg-[#1B1B1B]">
                        <div className="h-full rounded bg-[#D6D6D6] transition-all" style={{ width: `${doc.progress}%` }} />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={doc.status} /></td>
                  <td className="px-4 py-3.5 font-mono text-[#A2A2A2]">v{doc.version}</td>
                  <td className="px-4 py-3.5 font-mono text-[#A2A2A2]">{doc.section_count}</td>
                  <td className="px-4 py-3.5 font-mono text-[#F4F4F4]">{doc.chunk_count}</td>
                  <td className="px-4 py-3.5 font-mono text-[#777777]">{Math.max(1, Math.round(doc.size_bytes / 1024))} KB</td>
                  <td className="px-4 py-3.5 font-mono text-[10px] uppercase text-[#777777]">{doc.storage_backend}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setInspectDocId(doc.id);
                          setInspectTab("chunks");
                        }}
                        className="rounded border border-[#292929] p-1.5 text-[#A2A2A2] hover:border-[#4A4A4A] hover:text-[#F4F4F4]"
                        title="Inspect document & chunks"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        onClick={() => {
                          setUpdateTargetId(doc.id);
                          updateInputRef.current?.click();
                        }}
                        className="rounded border border-[#292929] p-1.5 text-[#A2A2A2] hover:border-[#4A4A4A] hover:text-[#F4F4F4]"
                        title="Upload new version (incremental update)"
                      >
                        <Upload size={13} />
                      </button>
                      <button
                        onClick={() => reprocessMut.mutate(doc.id)}
                        className="rounded border border-[#292929] p-1.5 text-[#A2A2A2] hover:border-[#4A4A4A] hover:text-[#F4F4F4]"
                        title="Reprocess document"
                      >
                        <RefreshCw size={13} />
                      </button>
                      <button
                        onClick={() => deleteMut.mutate(doc.id)}
                        className="rounded border border-[#292929] p-1.5 text-[#777777] hover:border-[#4A4A4A] hover:text-[#F4F4F4]"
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
        <div className="mb-4 flex gap-1 border-b border-[#202020]">
          {(["chunks", "sections", "text", "versions"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setInspectTab(tab)}
              className={`border-b-2 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.7px] ${inspectTab === tab
                ? "border-[#F4F4F4] text-[#F4F4F4]"
                : "border-transparent text-[#777777] hover:text-[#BDBDBD]"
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
              <div key={ch.id} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3.5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#858585]">
                  <span>#{ch.chunk_index} · {ch.heading_path}</span>
                  <span>{ch.token_count} tok · {ch.chunking_strategy}</span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-[12.5px] leading-[19px] text-[#BDBDBD]">
                  {ch.text}
                </pre>
              </div>
            ))
          ) : inspectTab === "sections" ? (
            (detail?.sections ?? []).map((sec) => (
              <div key={sec.id} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#858585]">
                  <span>{sec.heading_path}</span>
                  <span className="uppercase">{sec.section_type}</span>
                </div>
                <p className="whitespace-pre-wrap text-[12.5px] leading-[19px] text-[#BDBDBD]">
                  {sec.content}
                </p>
              </div>
            ))
          ) : inspectTab === "text" ? (
            <pre className="whitespace-pre-wrap rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-4 font-mono text-[11.5px] leading-[19px] text-[#BDBDBD]">
              {detail?.extracted_text || "No extracted text available."}
            </pre>
          ) : (
            (detail?.versions ?? []).map((v) => (
              <div key={v.version} className="rounded-[5px] border border-[#202020] bg-[#0B0B0B] p-3.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#F4F4F4]">Version v{v.version}</span>
                  <StatusBadge status={v.status} />
                </div>
                <div className="mt-1.5 text-[#777777]">{v.reason}</div>
                <div className="mt-2 flex flex-wrap gap-4 text-[10px] text-[#A2A2A2]">
                  <span>unchanged: {v.unchanged_sections}</span>
                  <span>changed: {v.changed_sections}</span>
                  <span>added: {v.added_sections}</span>
                  <span>removed: {v.removed_sections}</span>
                  <span className="text-[#F4F4F4]">reused chunks: {v.reused_chunks}</span>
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

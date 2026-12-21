"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  ThumbsDown,
  ThumbsUp,
  Terminal,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, StatusBadge } from "@/components/ui/primitives";
import { api, streamPost } from "@/lib/api";
import type { Conversation, ConversationMessage, QueryTrace } from "@/types";

export default function PlaygroundPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const qc = useQueryClient();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [activeTrace, setActiveTrace] = useState<QueryTrace | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: convsData } = useQuery({
    queryKey: ["conversations", projectId],
    queryFn: () => api<{ items: Conversation[] }>(`/api/v1/projects/${projectId}/conversations`),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const loadConversation = async (id: string) => {
    try {
      const res = await api<{ item: Conversation }>(`/api/v1/conversations/${id}`);
      setConversationId(id);
      setMessages(res.item.messages ?? []);
      const lastTrace = [...(res.item.messages ?? [])].reverse().find((m) => m.trace)?.trace ?? null;
      setActiveTrace(lastTrace);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load conversation");
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = input.trim();
    if (!q || streaming) return;
    setInput("");
    setStreaming(true);

    const userMsg: ConversationMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: q,
      created_at: new Date().toISOString(),
    };
    const asstId = `a-${Date.now()}`;
    const placeholder: ConversationMessage = {
      id: asstId,
      role: "assistant",
      content: "",
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg, placeholder]);

    try {
      let accumulated = "";
      await streamPost(
        `/api/v1/projects/${projectId}/query`,
        { query: q, conversation_id: conversationId, stream: true },
        (event, payload) => {
          if (event === "meta") {
            const meta = payload as { conversation_id?: string };
            if (meta.conversation_id) setConversationId(meta.conversation_id);
          } else if (event === "token") {
            const tok = (payload as { text?: string }).text ?? "";
            accumulated += tok;
            setMessages((prev) =>
              prev.map((m) => (m.id === asstId ? { ...m, content: accumulated } : m))
            );
          } else if (event === "done") {
            const done = payload as { trace: QueryTrace; conversation_id: string };
            setConversationId(done.conversation_id);
            setActiveTrace(done.trace);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === asstId
                  ? {
                      ...m,
                      id: done.trace.query_id,
                      content: done.trace.answer,
                      citations: done.trace.citations,
                      trace: done.trace,
                    }
                  : m
              )
            );
          }
        }
      );
      qc.invalidateQueries({ queryKey: ["conversations", projectId] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Query failed");
      setMessages((prev) => prev.filter((m) => m.id !== asstId));
    } finally {
      setStreaming(false);
    }
  };

  const sendFeedback = async (queryId: string, rating: "up" | "down") => {
    try {
      await api(`/api/v1/query-logs/${queryId}/feedback`, {
        method: "POST",
        body: JSON.stringify({ rating }),
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === queryId ? { ...m, feedback: rating } : m))
      );
      toast.success("Feedback recorded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Feedback failed");
    }
  };

  return (
    <DashboardShell
      title="Playground"
      eyebrow="INTERACTIVE RAG TESTING"
      projectId={projectId}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setConversationId(null);
            setMessages([]);
            setActiveTrace(null);
          }}
        >
          <Plus size={14} /> New Chat
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[180px_minmax(0,1fr)_310px]">
        {/* History column */}
        <Card className="hidden p-3 xl:block max-h-[640px] overflow-y-auto">
          <div className="mb-2 px-2 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#777777]">
            Conversations
          </div>
          <div className="space-y-1">
            {(convsData?.items ?? []).length === 0 ? (
              <div className="px-2 py-4 text-[11.5px] text-[#666666]">No history yet</div>
            ) : (
              convsData?.items.map((c) => (
                <button
                  key={c.id}
                  onClick={() => loadConversation(c.id)}
                  className={`w-full truncate rounded px-2 py-1.5 text-left text-[12px] transition-colors ${
                    conversationId === c.id
                      ? "bg-[#202020] text-[#F4F4F4]"
                      : "text-[#858585] hover:bg-[#141414] hover:text-[#BDBDBD]"
                  }`}
                >
                  {c.title}
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Chat column */}
        <Card className="flex h-[640px] min-w-0 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="font-mono text-[10px] tracking-[1px] text-[#777777]">
                  GROUNDED RAG PLAYGROUND
                </div>
                <h2 className="mt-2 text-[18px] font-medium text-[#F4F4F4]">
                  Ask a question about your indexed documents
                </h2>
                <p className="mt-1.5 max-w-[360px] text-[12.5px] text-[#777777]">
                  Responses stream with inline source citations, retrieval scores, and a full inspectable trace on the right.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[92%] rounded-[6px] border px-4 py-3 text-[13.5px] ${
                      m.role === "user"
                        ? "border-[#353535] bg-[#161616] text-[#F4F4F4]"
                        : "border-[#202020] bg-[#0B0B0B] text-[#BDBDBD] retrive-prose"
                    }`}
                  >
                    {m.role === "assistant" ? (
                      m.content ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      ) : (
                        <span className="font-mono text-[11px] text-[#777777] animate-pulse">
                          Retrieving context &amp; generating...
                        </span>
                      )
                    ) : (
                      m.content
                    )}
                  </div>

                  {m.role === "assistant" && m.citations && m.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.citations.map((cit) => (
                        <button
                          key={cit.chunk_id}
                          onClick={() => m.trace && setActiveTrace(m.trace)}
                          className="rounded border border-[#292929] bg-[#101010] px-2 py-0.5 font-mono text-[10px] text-[#A2A2A2] hover:border-[#555555] hover:text-[#F4F4F4]"
                        >
                          [{cit.index}] {cit.document_name} · {cit.score.toFixed(2)}
                        </button>
                      ))}
                    </div>
                  )}

                  {m.role === "assistant" && m.trace && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-[#777777]">
                      <span className="whitespace-nowrap">{m.trace.latency_ms} ms</span>
                      <span className="whitespace-nowrap">{m.trace.total_tokens} tok</span>
                      <span className="truncate max-w-[180px]">{m.trace.pipeline_label}</span>
                      <button
                        onClick={() => setActiveTrace(m.trace!)}
                        className="whitespace-nowrap text-[#A2A2A2] hover:text-[#F4F4F4]"
                      >
                        Inspect trace
                      </button>
                      <button
                        onClick={() => sendFeedback(m.id, "up")}
                        className={m.feedback === "up" ? "text-[#F4F4F4]" : "hover:text-[#F4F4F4]"}
                        aria-label="Thumbs up"
                      >
                        <ThumbsUp size={12} />
                      </button>
                      <button
                        onClick={() => sendFeedback(m.id, "down")}
                        className={m.feedback === "down" ? "text-[#F4F4F4]" : "hover:text-[#F4F4F4]"}
                        aria-label="Thumbs down"
                      >
                        <ThumbsDown size={12} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="border-t border-[#202020] bg-[#0B0B0B] p-3 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question grounded in your documents..."
              disabled={streaming}
            />
            <Button type="submit" loading={streaming} className="shrink-0 h-10 px-4">
              <Send size={14} />
            </Button>
          </form>
        </Card>

        {/* Trace Inspector column */}
        <Card className="h-[640px] overflow-y-auto p-4">
          <div className="mb-3 flex items-center justify-between border-b border-[#202020] pb-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[1px] text-[#A2A2A2]">
              <Terminal size={12} /> QUERY TRACE
            </span>
            {activeTrace && <StatusBadge status={activeTrace.mode.toUpperCase()} />}
          </div>

          {!activeTrace ? (
            <p className="py-10 text-center text-[12px] text-[#777777]">
              Send a query or click &quot;Inspect trace&quot; on any answer to examine retrieved chunks, scores, tokens, and cost.
            </p>
          ) : (
            <div className="space-y-4 text-[11.5px]">
              <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                <div className="rounded border border-[#202020] bg-[#0B0B0B] p-2.5">
                  <div className="text-[#777777]">LATENCY</div>
                  <div className="mt-1 text-[#F4F4F4]">{activeTrace.latency_ms} ms</div>
                </div>
                <div className="rounded border border-[#202020] bg-[#0B0B0B] p-2.5">
                  <div className="text-[#777777]">TOKENS</div>
                  <div className="mt-1 text-[#F4F4F4]">{activeTrace.total_tokens}</div>
                </div>
                <div className="rounded border border-[#202020] bg-[#0B0B0B] p-2.5">
                  <div className="text-[#777777]">EMBEDDING</div>
                  <div className="mt-1 text-[#F4F4F4] truncate">{activeTrace.embedding_status}</div>
                </div>
                <div className="rounded border border-[#202020] bg-[#0B0B0B] p-2.5">
                  <div className="text-[#777777]">EST. COST</div>
                  <div className="mt-1 text-[#F4F4F4]">${activeTrace.estimated_cost_usd.toFixed(6)}</div>
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[9.5px] uppercase text-[#777777]">
                  Retrieved Candidates ({activeTrace.retrieved_candidates.length})
                </div>
                <div className="space-y-2">
                  {activeTrace.retrieved_candidates.map((cand, i) => (
                    <div key={cand.chunk_id} className="rounded border border-[#202020] bg-[#0B0B0B] p-2.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] text-[#A2A2A2]">
                        <span className="truncate">[{i + 1}] {cand.document_name}</span>
                        <span className="shrink-0 text-[#F4F4F4]">
                          {cand.rerank_score !== null && cand.rerank_score !== undefined
                            ? `rerank ${cand.rerank_score.toFixed(3)}`
                            : `vec ${cand.vector_score.toFixed(3)}`}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[9px] text-[#666666] truncate">
                        {cand.heading_path}
                      </div>
                      <p className="mt-1.5 line-clamp-4 text-[11px] leading-[16px] text-[#858585]">
                        {cand.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}

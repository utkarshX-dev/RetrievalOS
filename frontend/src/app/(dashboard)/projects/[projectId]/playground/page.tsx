"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUp,
  History,
  Plus,
  Sparkles,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { AIResponse } from "@/components/ui/ai-response";
import { Button, LinkButton, StatusBadge } from "@/components/ui/primitives";
import { api, streamPost } from "@/lib/api";
import type { Conversation, ConversationMessage, Project, QueryTrace } from "@/types";

export default function PlaygroundPage() {
  const { projectId } = useParams<{ projectId: string }>();
  return <PlaygroundChat key={projectId} projectId={projectId} />;
}

function PlaygroundChat({ projectId }: { projectId: string }) {
  const qc = useQueryClient();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [activeTrace, setActiveTrace] = useState<QueryTrace | null>(null);
  const [traceOpen, setTraceOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const initialConversationHandled = useRef(false);

  const { data: projectData } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => api<{ item: Project }>(`/api/v1/projects/${projectId}`),
  });
  const assistantMode = projectData?.item.assistant_mode ?? "knowledge";
  const traceAvailable =
    projectData?.item.assistant_mode !== undefined && assistantMode !== "general";

  const { data: convsData } = useQuery({
    queryKey: ["conversations", projectId],
    queryFn: () => api<{ items: Conversation[] }>(`/api/v1/projects/${projectId}/conversations`),
  });

  const updateConversationId = useCallback((id: string | null) => {
    setConversationId(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("conversationId", id);
    else url.searchParams.delete("conversationId");
    window.history.replaceState(null, "", url);
  }, []);

  const loadConversation = useCallback(async (id: string) => {
    setLoadingConversation(true);
    try {
      const res = await api<{ item: Conversation }>(`/api/v1/conversations/${id}`);
      if (res.item.project_id !== projectId) {
        throw new Error("This conversation does not belong to the current project.");
      }
      updateConversationId(id);
      setMessages(res.item.messages ?? []);
      const lastTrace = [...(res.item.messages ?? [])].reverse().find((message) => message.trace)?.trace ?? null;
      setActiveTrace(lastTrace);
      setTraceOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load conversation");
    } finally {
      setLoadingConversation(false);
    }
  }, [projectId, updateConversationId]);

  useEffect(() => {
    if (initialConversationHandled.current) return;
    initialConversationHandled.current = true;
    const id = new URLSearchParams(window.location.search).get("conversationId");
    // Load the conversation addressed by the URL when returning from history.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id) void loadConversation(id);
  }, [loadConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streaming]);

  const startNewChat = () => {
    updateConversationId(null);
    setMessages([]);
    setActiveTrace(null);
    setTraceOpen(false);
    setInput("");
    composerRef.current?.focus();
  };

  const handleSend = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const query = input.trim();
    if (!query || streaming || loadingConversation) return;

    setInput("");
    if (composerRef.current) composerRef.current.style.height = "auto";
    setStreaming(true);

    const userMessage: ConversationMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
      created_at: new Date().toISOString(),
    };
    const assistantId = `assistant-${Date.now()}`;
    const pendingMessage: ConversationMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      created_at: new Date().toISOString(),
    };
    setMessages((current) => [...current, userMessage, pendingMessage]);

    try {
      let accumulated = "";
      await streamPost(
        `/api/v1/projects/${projectId}/query`,
        { query, conversation_id: conversationId, stream: true },
        (eventName, payload) => {
          if (eventName === "meta") {
            const meta = payload as { conversation_id?: string };
            if (meta.conversation_id) updateConversationId(meta.conversation_id);
          } else if (eventName === "token") {
            accumulated += (payload as { text?: string }).text ?? "";
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId ? { ...message, content: accumulated } : message
              )
            );
          } else if (eventName === "done") {
            const done = payload as { trace: QueryTrace; conversation_id: string };
            updateConversationId(done.conversation_id);
            setActiveTrace(done.trace);
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId
                  ? {
                      ...message,
                      id: done.trace.query_id,
                      content: done.trace.answer,
                      citations: done.trace.citations,
                      trace: done.trace,
                    }
                  : message
              )
            );
          }
        }
      );
      qc.invalidateQueries({ queryKey: ["conversations", projectId] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Query failed");
      setMessages((current) =>
        current.filter((message) => message.id !== assistantId && message.id !== userMessage.id)
      );
    } finally {
      setStreaming(false);
    }
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const sendFeedback = async (queryId: string, rating: "up" | "down") => {
    try {
      await api(`/api/v1/query-logs/${queryId}/feedback`, {
        method: "POST",
        body: JSON.stringify({ rating }),
      });
      setMessages((current) =>
        current.map((message) => (message.id === queryId ? { ...message, feedback: rating } : message))
      );
      toast.success("Feedback recorded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Feedback failed");
    }
  };

  const prompts =
    assistantMode === "general"
      ? ["Explain a complex topic simply", "Help me brainstorm ideas", "Summarize key points"]
      : assistantMode === "hybrid"
        ? ["Summarize the most important information", "Find gaps in this knowledge", "Compare related topics"]
        : ["Summarize the indexed documents", "Find key decisions and dates", "Explain a topic from my files"];
  const currentTitle =
    convsData?.items.find((conversation) => conversation.id === conversationId)?.title ?? "New chat";
  const description =
    assistantMode === "general"
      ? "Ask a question, explore an idea, or get help with a task."
      : assistantMode === "hybrid"
        ? "Ask about your knowledge base or explore a topic more broadly."
        : "Ask questions and get answers grounded in this project's documents.";

  return (
    <DashboardShell
      title="Playground"
      eyebrow="PROJECT CHAT"
      projectId={projectId}
      actions={
        <>
          <LinkButton
            href={`/projects/${projectId}/playground/history`}
            variant="secondary"
            size="sm"
          >
            <History size={14} /> Previous chats
          </LinkButton>
          <Button
            variant="secondary"
            size="sm"
            onClick={startNewChat}
            disabled={streaming || loadingConversation}
          >
            <Plus size={14} /> New chat
          </Button>
        </>
      }
    >
      <div className="grid gap-5">
        <div className="min-w-0">
          <section className="relative flex h-[calc(100dvh-15rem)] min-h-[320px] max-h-[780px] min-w-0 flex-col overflow-hidden bg-transparent">
            <header className="flex h-10 shrink-0 items-center justify-between px-1">
              <div className="min-w-0">
                <h2 className="truncate text-[12px] font-medium text-[#D4D4D8]">{currentTitle}</h2>
              </div>
              {activeTrace && traceAvailable && (
                <button
                  type="button"
                  onClick={() => setTraceOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-[#A1A1AA] transition-colors hover:bg-[#18191C] hover:text-white"
                >
                  <Terminal size={13} /> Trace
                </button>
              )}
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-7 sm:py-8">
              {messages.length === 0 ? (
                <div className="mx-auto flex h-full max-w-[640px] flex-col items-center justify-center text-center">
                  {loadingConversation ? (
                    <p className="text-[13px] text-[#A1A1AA]">Loading conversation…</p>
                  ) : (
                    <>
                      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#303034] bg-[#18191C] text-[#E4E4E7] shadow-[0_8px_32px_rgba(255,255,255,0.04)]">
                        <Sparkles size={21} strokeWidth={1.7} />
                      </div>
                      <h2 className="text-[25px] font-medium tracking-[-0.035em] text-[#F4F4F5] sm:text-[30px]">
                        What can I help with?
                      </h2>
                      <p className="mt-2 max-w-[440px] text-[13px] leading-6 text-[#A1A1AA]">{description}</p>
                      <div className="mt-8 grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
                        {prompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => {
                              setInput(prompt);
                              composerRef.current?.focus();
                            }}
                            className="min-h-14 rounded-xl border border-[#27272A] bg-[#121315] px-4 py-3 text-left text-[12px] leading-5 text-[#D4D4D8] transition-colors hover:border-[#52525B] hover:bg-[#18191C]"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7">
                  {messages.map((message) =>
                    message.role === "user" ? (
                      <div key={message.id} className="flex justify-end">
                        <div className="max-w-[88%] whitespace-pre-wrap rounded-[22px] bg-[#232427] px-4 py-3 text-[14px] leading-6 text-[#F4F4F5] sm:px-5">
                          {message.content}
                        </div>
                      </div>
                    ) : (
                      <div key={message.id} className="flex items-start gap-3 sm:gap-4">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#303034] bg-[#18191C] text-[#E4E4E7]">
                          <Sparkles size={15} strokeWidth={1.8} />
                        </div>
                        <div className="min-w-0 flex-1 pt-1">
                          <AIResponse
                            text={message.content}
                            isStreaming={streaming && messages[messages.length - 1]?.id === message.id}
                            className="text-[14px] leading-7 text-[#E4E4E7]"
                          />
                          {message.trace && (
                            <div className="mt-2 flex items-center gap-3 text-[#71717A]">
                              <button
                                type="button"
                                onClick={() => void sendFeedback(message.id, "up")}
                                className={`rounded p-1 transition-colors hover:text-white ${message.feedback === "up" ? "text-white" : ""}`}
                                aria-label="Thumbs up"
                              >
                                <ThumbsUp size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => void sendFeedback(message.id, "down")}
                                className={`rounded p-1 transition-colors hover:text-white ${message.feedback === "down" ? "text-white" : ""}`}
                                aria-label="Thumbs down"
                              >
                                <ThumbsDown size={14} />
                              </button>
                              {traceAvailable && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!message.trace) return;
                                    setActiveTrace(message.trace);
                                    setTraceOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] transition-colors hover:text-white"
                                >
                                  <Terminal size={12} /> Inspect trace
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="shrink-0 px-3 pb-3 pt-2 sm:px-6 sm:pb-4">
              <form onSubmit={(event) => void handleSend(event)} className="mx-auto max-w-[820px]">
                <div className="rounded-[24px] border border-[#3F3F46] bg-[#18191C] px-3 py-2 shadow-[0_10px_35px_rgba(0,0,0,0.2)] transition-colors focus-within:border-[#71717A]">
                  <textarea
                    ref={composerRef}
                    rows={1}
                    maxLength={4000}
                    value={input}
                    onChange={(event) => {
                      setInput(event.target.value);
                      event.currentTarget.style.height = "auto";
                      event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 160)}px`;
                    }}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Message your project..."
                    disabled={streaming || loadingConversation}
                    aria-label="Message"
                    className="block max-h-40 min-h-8 w-full resize-none overflow-y-auto bg-transparent px-2 py-1.5 text-[14px] leading-6 text-[#F4F4F5] outline-none placeholder:text-[#71717A] focus-visible:outline-none"
                  />
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="hidden text-[10px] text-[#71717A] sm:inline">
                      Enter to send · Shift + Enter for a new line
                    </span>
                    <button
                      type="submit"
                      disabled={!input.trim() || streaming}
                      aria-label="Send message"
                      className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] text-white transition-colors hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:bg-[#3F3F46] disabled:text-[#71717A]"
                    >
                      <ArrowUp size={17} strokeWidth={2.3} />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-center text-[10px] text-[#71717A]">
                  Responses may be inaccurate. Verify important information.
                </p>
              </form>
            </div>
          </section>

          {traceOpen && activeTrace && traceAvailable && (
              <aside className="fixed right-6 top-[clamp(10rem,36vh,18rem)] bottom-6 z-50 flex w-[min(380px,calc(100vw-2rem))] flex-col border border-[#303034] bg-[#111214] shadow-[-20px_0_60px_rgba(0,0,0,0.35)]">
                <div className="flex h-[62px] shrink-0 items-center justify-between border-b border-[#27272A] px-4">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#E4E4E7]">
                    <Terminal size={14} /> Query trace
                    <StatusBadge status={activeTrace.mode.toUpperCase()} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setTraceOpen(false)}
                    className="rounded-lg p-2 text-[#A1A1AA] transition-colors hover:bg-[#27272A] hover:text-white"
                    aria-label="Close query trace"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 text-[11px]">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ["Latency", `${activeTrace.latency_ms} ms`],
                      ["Tokens", String(activeTrace.total_tokens)],
                      ["Embedding", activeTrace.embedding_status],
                      ["Est. cost", `$${activeTrace.estimated_cost_usd.toFixed(6)}`],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-[#27272A] bg-[#18191C] p-3">
                        <div className="text-[9px] uppercase tracking-wide text-[#71717A]">{label}</div>
                        <div className="mt-1 truncate text-[12px] text-[#E4E4E7]">{value}</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="mb-2 text-[10px] font-medium text-[#A1A1AA]">
                      Retrieved candidates · {activeTrace.retrieved_candidates.length}
                    </div>
                    <div className="space-y-2">
                      {activeTrace.retrieved_candidates.map((candidate, index) => (
                        <div key={candidate.chunk_id} className="rounded-xl border border-[#27272A] bg-[#18191C] p-3">
                          <div className="flex items-center justify-between gap-2 text-[10px] text-[#A1A1AA]">
                            <span className="truncate">[{index + 1}] {candidate.document_name}</span>
                            <span className="shrink-0 text-[#D4D4D8]">
                              {candidate.rerank_score !== null && candidate.rerank_score !== undefined
                                ? `rerank ${candidate.rerank_score.toFixed(3)}`
                                : `vec ${candidate.vector_score.toFixed(3)}`}
                            </span>
                          </div>
                          <div className="mt-1 truncate text-[9px] text-[#71717A]">{candidate.heading_path}</div>
                          <p className="mt-2 line-clamp-4 text-[11px] leading-5 text-[#A1A1AA]">{candidate.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>
            )}
        </div>
      </div>
    </DashboardShell>
  );
}

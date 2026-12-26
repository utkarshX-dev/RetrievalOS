"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  MessageSquareText,
  Plus,
  Search,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { LinkButton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { Conversation } from "@/types";

const EMPTY_CONVERSATIONS: Conversation[] = [];

function formatUpdatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function PlaygroundHistoryPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [search, setSearch] = useState("");
  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["conversations", projectId],
    queryFn: () =>
      api<{ items: Conversation[] }>(`/api/v1/projects/${projectId}/conversations`),
  });

  const conversations = data?.items ?? EMPTY_CONVERSATIONS;
  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((conversation) => {
      const latestMessage = conversation.messages?.at(-1)?.content ?? "";
      return `${conversation.title} ${latestMessage}`.toLowerCase().includes(term);
    });
  }, [conversations, search]);

  return (
    <DashboardShell
      title="Previous chats"
      eyebrow="PROJECT CHAT"
      projectId={projectId}
      actions={
        <>
          <LinkButton
            href={`/projects/${projectId}/playground`}
            variant="secondary"
            size="sm"
          >
            <ArrowLeft size={14} /> Back to chat
          </LinkButton>
          <LinkButton
            href={`/projects/${projectId}/playground`}
            size="sm"
          >
            <Plus size={14} /> New chat
          </LinkButton>
        </>
      }
    >
      <section className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-[#FFFFFF]">
              Chat history
            </h2>
            <p className="mt-1 text-[13px] text-[#94A3B8]">
              Find a conversation and pick up where you left off.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[#64748B]">
            {conversations.length} {conversations.length === 1 ? "chat" : "chats"}
          </div>
        </div>

        <label className="mb-5 flex h-11 items-center gap-2.5 rounded-xl border border-[#1E293B] bg-[#111827] px-3.5 text-[#94A3B8] focus-within:border-[var(--accent)]">
          <Search size={16} className="shrink-0" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search chats or messages"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#FFFFFF] outline-none placeholder:text-[#64748B]"
            aria-label="Search chat history"
          />
        </label>

        {isLoading ? (
          <div className="rounded-2xl border border-[#1E293B] bg-[#111827] px-5 py-10 text-center text-[13px] text-[#94A3B8]">
            Loading your chats…
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-[#F87171]/30 bg-[#F87171]/10 px-5 py-8 text-center text-[13px] text-[#FCA5A5]"
          >
            {error instanceof Error ? error.message : "Could not load chat history."}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#1E293B] bg-[#111827]/60 px-5 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B] text-[#60A5FA]">
              <MessageSquareText size={18} />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[#FFFFFF]">
              {search.trim() ? "No matching chats" : "No conversations yet"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-5 text-[#94A3B8]">
              {search.trim()
                ? "Try another search term."
                : "Start a chat in the Playground and it will appear here."}
            </p>
            {!search.trim() && (
              <div className="mt-5">
                <LinkButton href={`/projects/${projectId}/playground`} size="sm">
                  <Plus size={14} /> Start a chat
                </LinkButton>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredConversations.map((conversation) => {
              const latestMessage = conversation.messages?.at(-1)?.content?.trim();
              const messageCount = conversation.messages?.length ?? 0;
              return (
                <Link
                  key={conversation.id}
                  href={`/projects/${projectId}/playground?conversationId=${encodeURIComponent(conversation.id)}`}
                  className="group flex items-center gap-4 rounded-2xl border border-[#1E293B] bg-[#111827] p-4 transition-colors hover:border-[#334155] hover:bg-[#1E293B]/70 sm:px-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B]/70 text-[#60A5FA]">
                    <MessageSquareText size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <h3 className="truncate text-[14px] font-medium text-[#FFFFFF]">
                        {conversation.title || "New chat"}
                      </h3>
                      <span className="shrink-0 text-[11px] text-[#64748B]">
                        {formatUpdatedAt(conversation.updated_at)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[12px] text-[#94A3B8]">
                      {latestMessage || "No messages"}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#64748B]">
                      <Clock3 size={12} />
                      {messageCount} {messageCount === 1 ? "message" : "messages"}
                    </div>
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-[#64748B] transition-colors group-hover:text-[var(--accent)]"
                  />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}

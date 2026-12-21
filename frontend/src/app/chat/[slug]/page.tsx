"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Lock, Send } from "lucide-react";
import { BrandMark } from "@/components/ui/Brand";
import { Button, Input, StatusBadge } from "@/components/ui/primitives";
import { API_URL } from "@/lib/api";
import type { Citation } from "@/types";

interface PublicDeploymentInfo {
  name: string;
  slug: string;
  status: string;
  access_mode: string;
  requires_password: boolean;
  welcome_message: string;
  mode: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  latency_ms?: number;
}

export default function HostedChatbotPage() {
  const { slug } = useParams<{ slug: string }>();
  const [info, setInfo] = useState<PublicDeploymentInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/v1/public/deployments/${slug}`)
      .then(async (res) => {
        if (!res.ok) {
          const b = await res.json().catch(() => ({}));
          throw new Error(b.detail || "Chatbot unavailable");
        }
        return res.json() as Promise<PublicDeploymentInfo>;
      })
      .then((d) => {
        setInfo(d);
        if (!d.requires_password) setUnlocked(true);
        setMessages([{ role: "assistant", content: d.welcome_message }]);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load chatbot"));
  }, [slug]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content: q }]);

    try {
      const res = await fetch(`${API_URL}/api/v1/public/deployments/${slug}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, password: password || undefined }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.detail || "Query failed");
      }
      const data = (await res.json()) as { answer: string; citations: Citation[]; latency_ms: number };
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, citations: data.citations, latency_ms: data.latency_ms },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: err instanceof Error ? err.message : "Could not generate answer." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  if (loadError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#080808] p-6 text-center text-[#F4F4F4]">
        <BrandMark size={28} />
        <h1 className="mt-5 text-[22px] font-medium">Chatbot unavailable</h1>
        <p className="mt-2 max-w-[380px] text-[13.5px] text-[#777777]">{loadError}</p>
      </main>
    );
  }

  if (!info) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] font-mono text-[11px] text-[#777777]">
        LOADING CHATBOT...
      </main>
    );
  }

  if (info.requires_password && !unlocked) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#080808] p-6 text-[#F4F4F4]">
        <div className="w-full max-w-[380px] rounded-[8px] border border-[#292929] bg-[#0D0D0D] p-7">
          <div className="mb-4 flex items-center gap-2 text-[#A2A2A2]">
            <Lock size={15} />
            <span className="font-mono text-[10px] tracking-[1px]">PROTECTED DEPLOYMENT</span>
          </div>
          <h1 className="text-[22px] font-medium">{info.name}</h1>
          <p className="mt-1.5 text-[13px] text-[#777777]">
            Enter the deployment password to start chatting.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (password.trim()) setUnlocked(true);
            }}
            className="mt-5 space-y-3"
          >
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Deployment password"
            />
            <Button type="submit" className="w-full h-10">
              Continue
            </Button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#080808] text-[#F4F4F4]">
      <header className="flex h-[64px] items-center justify-between border-b border-[#292929] bg-[#0B0B0B] px-5">
        <div className="flex items-center gap-3">
          <BrandMark size={20} />
          <div>
            <div className="text-[14px] font-medium text-[#F4F4F4]">{info.name}</div>
            <div className="font-mono text-[9.5px] text-[#777777]">POWERED BY RETRIVEOS</div>
          </div>
        </div>
        <StatusBadge status={info.mode.toUpperCase()} />
      </header>

      <div className="mx-auto flex w-full max-w-[820px] flex-1 flex-col p-5">
        <div className="flex-1 space-y-5 overflow-y-auto pb-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[90%] rounded-[6px] border px-4 py-3 text-[13.5px] ${
                  m.role === "user"
                    ? "border-[#353535] bg-[#161616] text-[#F4F4F4]"
                    : "border-[#202020] bg-[#0D0D0D] text-[#BDBDBD] retrive-prose"
                }`}
              >
                {m.role === "assistant" ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                ) : (
                  m.content
                )}
              </div>
              {m.citations && m.citations.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.citations.map((c) => (
                    <span
                      key={c.chunk_id}
                      className="rounded border border-[#292929] bg-[#0D0D0D] px-2 py-0.5 font-mono text-[9.5px] text-[#858585]"
                    >
                      [{c.index}] {c.document_name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form onSubmit={send} className="flex gap-2 rounded-[6px] border border-[#292929] bg-[#0B0B0B] p-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            disabled={busy}
            className="border-none bg-transparent"
          />
          <Button type="submit" loading={busy} className="h-10 px-4">
            <Send size={14} />
          </Button>
        </form>
      </div>
    </main>
  );
}

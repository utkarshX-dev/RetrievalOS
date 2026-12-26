"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AIResponseCitation {
  id: string;
  index: number;
  title: string;
  url?: string;
}

export interface AIResponseProps {
  text: string;
  isStreaming?: boolean;
  citations?: AIResponseCitation[];
  className?: string;
}

export function AIResponse({
  text,
  isStreaming = false,
  citations,
  className,
}: AIResponseProps) {
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <motion.div
      aria-busy={isStreaming}
      aria-live="polite"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn("group relative space-y-3", className)}
    >
      <div className="retrive-prose text-[14px] leading-[1.75] text-[#D4D4D8]">
        {text ? (
          <>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
            {isStreaming && (
              <motion.span
                aria-hidden="true"
                animate={reduceMotion ? undefined : { opacity: [1, 0.2, 1] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                className="ml-0.5 inline-block h-[14px] w-[2px] rounded-full bg-[#FFFFFF] align-middle"
              />
            )}
          </>
        ) : (
          <div className="flex items-center gap-2.5 py-1">
            <span className="flex items-center gap-1" aria-hidden="true">
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  className="h-1.5 w-1.5 rounded-full bg-[#D4D4D8]"
                  animate={
                    reduceMotion
                      ? undefined
                      : { opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }
                  }
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    delay: dot * 0.16,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </span>
            <motion.span
              className="text-[13px] font-medium tracking-[-0.01em] text-[#A1A1AA]"
              animate={reduceMotion ? undefined : { opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              Generating…
            </motion.span>
          </div>
        )}
      </div>

      {!isStreaming && text && (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#303034] bg-[#18191C] px-3 py-1.5 font-mono text-[11px] text-[#A1A1AA] opacity-0 transition-colors hover:border-[#2563EB]/50 hover:bg-[#2563EB]/10 hover:text-[#93C5FD] group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            aria-label={copied ? "Copied response" : "Copy response"}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      )}

      {citations && citations.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {citations.map((cit) =>
            cit.url ? (
              <a
                key={cit.id}
                href={cit.url}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-[#1E293B] bg-[#111827] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8] transition-colors hover:border-[#475569] hover:text-[#FFFFFF]"
              >
                [{cit.index}] {cit.title}
              </a>
            ) : (
              <span
                key={cit.id}
                className="rounded border border-[#1E293B] bg-[#111827] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]"
              >
                [{cit.index}] {cit.title}
              </span>
            )
          )}
        </div>
      )}
    </motion.div>
  );
}

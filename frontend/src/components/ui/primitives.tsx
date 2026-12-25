"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { cn as twCn } from "@/lib/utils";
import { useClickSound } from "@/components/ui/SoundProvider";

export function cn(...classes: Array<string | false | null | undefined>) {
  return twCn(classes);
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading,
  disabled,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const { playClick } = useClickSound();

  const variants = {
    primary:
      "bg-[#2563EB] text-white font-semibold border border-[#2563EB] hover:bg-[#3B82F6] brutal-press brutal-press-primary",
    accent:
      "bg-white text-[#080B12] font-semibold border border-white hover:bg-[#E2E8F0] brutal-press brutal-press-dark",
    secondary:
      "bg-[#111827] text-white font-medium border border-[#1E293B] hover:bg-[#1E293B] hover:border-[#334155] brutal-press brutal-press-secondary",
    ghost:
      "bg-transparent text-[#94A3B8] border border-transparent hover:text-white hover:bg-[#1E293B] hover:border-[#1E293B] transition-colors active:translate-y-[1px]",
    danger:
      "bg-[#111827] text-[#FCA5A5] border border-[#1E293B] hover:bg-[#F87171] hover:text-[#080B12] hover:border-[#F87171] brutal-press brutal-press-danger",
  };
  const sizes = {
    sm: "h-9 px-3.5 text-[12px] gap-1.5 rounded-lg",
    md: "h-10 px-4 text-[13px] gap-2 rounded-lg",
    lg: "h-12 px-5 text-[14px] gap-2.5 rounded-xl tracking-[-0.01em]",
  };

  return (
    <button
      disabled={disabled || loading}
      onClick={(e) => {
        playClick(variant === "primary" || variant === "accent" ? "heavy" : "default");
        onClick?.(e);
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-sans text-[13px] font-semibold tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] disabled:opacity-45 disabled:shadow-none disabled:transform-none select-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  arrow = false,
  className,
  children,
}: {
  href: string;
  variant?: "primary" | "secondary" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { playClick } = useClickSound();

  const variants = {
    primary:
      "bg-[#2563EB] text-white font-semibold border border-[#2563EB] hover:bg-[#3B82F6] brutal-press brutal-press-primary",
    accent:
      "bg-white text-[#080B12] font-semibold border border-white hover:bg-[#E2E8F0] brutal-press brutal-press-dark",
    secondary:
      "bg-[#111827] text-white font-medium border border-[#1E293B] hover:bg-[#1E293B] hover:border-[#334155] brutal-press brutal-press-secondary",
    ghost:
      "bg-transparent text-[#94A3B8] border border-transparent hover:text-white hover:bg-[#1E293B] hover:border-[#1E293B] transition-colors",
  };
  const sizes = {
    sm: "h-9 px-3.5 text-[12px] gap-2 rounded-lg",
    md: "h-10 px-4 text-[13px] gap-2 rounded-lg",
    lg: "h-12 px-6 text-[13.5px] gap-2.5 rounded-xl",
  };
  return (
    <Link
      href={href}
      onClick={() => playClick(variant === "primary" || variant === "accent" ? "heavy" : "default")}
      className={cn(
        "group inline-flex items-center justify-center rounded-lg font-sans text-[13px] font-semibold tracking-[-0.01em] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]",
        variants[variant],
        sizes[size],
        className
      )}
    >
      <span>{children}</span>
      {arrow && (
        <ArrowUpRight
          size={15}
          strokeWidth={2.4}
          className={cn(
            "transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
            variant === "primary" || variant === "accent"
              ? "text-[#080B12]"
              : "text-[#94A3B8]"
          )}
        />
      )}
    </Link>
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#1E293B] bg-[#111827] shadow-[0_16px_42px_rgba(0,0,0,0.18)] transition-all duration-200 hover:border-[#334155] hover:shadow-[0_20px_48px_rgba(0,0,0,0.24)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3.5 text-[13px] text-white placeholder:text-[#64748B] outline-none transition-all hover:border-[#334155] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/15 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-[#1E293B] bg-[#111827] p-3.5 text-[13px] text-white placeholder:text-[#64748B] outline-none transition-all hover:border-[#334155] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/15 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3.5 text-[13px] text-white outline-none transition-all hover:border-[#334155] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/15 disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const s = status.toUpperCase();
  const isStrong = [
    "COMPLETED",
    "READY",
    "ACTIVE",
    "PUBLISHED",
    "LIVE",
    "PASS",
    "CONFIGURED",
    "CONNECTED",
    "SELECTED",
  ].includes(s);
  const isRunning = [
    "RUNNING",
    "EXTRACTING",
    "ANALYZING",
    "CHUNKING",
    "EMBEDDING",
    "INDEXING",
    "UPDATING",
    "TESTING",
  ].includes(s);
  const isFailed = ["FAILED", "REVOKED", "MISSING", "DISCONNECTED"].includes(s);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.04em] uppercase whitespace-nowrap",
        isStrong
          ? "border-[#A3E635]/70 bg-[#A3E635]/10 text-[#A3E635]"
          : isRunning
            ? "border-[#2563EB]/80 bg-[#2563EB]/10 text-[#2563EB]"
            : isFailed
              ? "border-[#F87171]/40 bg-[#F87171]/10 text-[#FCA5A5]"
              : "border-[#1E293B] bg-[#111827] text-[#94A3B8]",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          isStrong
            ? "bg-[#A3E635]"
            : isRunning
              ? "bg-[#2563EB] animate-pulse"
              : isFailed
                ? "bg-[#F87171]"
                : "bg-[#64748B]"
        )}
      />
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 font-sans text-[12px] font-semibold leading-[16px] tracking-[0.02em] text-[#94A3B8]",
        className
      )}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A3E635]" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-[#1E293B]", className)}
    />
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string; size?: number }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#1E293B] bg-[#111827]/70 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#1E293B] bg-[#1E293B] text-[#60A5FA]">
          <Icon size={18} />
        </div>
      )}
      <h3 className="text-[16px] font-semibold text-[#FFFFFF]">{title}</h3>
      <p className="mt-1.5 max-w-[380px] text-[13px] leading-[20px] text-[#94A3B8]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-[520px]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const { playClick } = useClickSound();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full rounded-2xl border border-[#1E293B] bg-[#111827] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.48)]",
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#1E293B] pb-4">
          <div>
            <h2 className="text-[18px] font-bold tracking-[-0.4px] text-[#FFFFFF]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[13px] text-[#94A3B8]">{description}</p>
            )}
          </div>
          <button
            onClick={() => {
              playClick("tick");
              onClose();
            }}
            className="rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-1 font-mono text-[11px] font-medium text-[#CBD5E1] brutal-press brutal-press-secondary"
            aria-label="Close modal"
          >
            ESC
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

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
      "bg-[#FFE600] text-[#080808] font-semibold border-2 border-[#FFE600] hover:bg-[#FFF04D] brutal-press brutal-press-primary",
    accent:
      "bg-[#F4F4F4] text-[#080808] font-semibold border-2 border-[#080808] ring-1 ring-[#F4F4F4] hover:bg-[#FFE600] hover:ring-[#FFE600] brutal-press brutal-press-dark",
    secondary:
      "bg-[#101010] text-[#F4F4F4] font-medium border-2 border-[#3F3F3F] hover:bg-[#161616] brutal-press brutal-press-secondary",
    ghost:
      "bg-transparent text-[#B0B0B0] border-2 border-transparent hover:text-[#FFE600] hover:bg-[#151515] hover:border-[#303030] transition-colors active:translate-y-[1px]",
    danger:
      "bg-[#151515] text-[#F4F4F4] border-2 border-[#555555] hover:bg-[#FF4D4D] hover:text-[#080808] hover:border-[#FF4D4D] brutal-press brutal-press-danger",
  };
  const sizes = {
    sm: "h-8 px-3 text-[12px] gap-1.5 rounded-[2px]",
    md: "h-9 px-4 text-[13px] gap-2 rounded-[2px]",
    lg: "h-[48px] px-5 text-[14px] gap-2.5 rounded-[2px] tracking-[-0.01em]",
  };

  return (
    <button
      disabled={disabled || loading}
      onClick={(e) => {
        playClick(variant === "primary" || variant === "accent" ? "heavy" : "default");
        onClick?.(e);
      }}
      className={cn(
        "inline-flex items-center justify-center uppercase font-mono tracking-[0.04em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600] disabled:opacity-45 disabled:shadow-none disabled:transform-none select-none",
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
      "bg-[#FFE600] text-[#080808] font-semibold border-2 border-[#FFE600] hover:bg-[#FFF04D] brutal-press brutal-press-primary",
    accent:
      "bg-[#F4F4F4] text-[#080808] font-semibold border-2 border-[#F4F4F4] hover:bg-[#FFE600] hover:border-[#FFE600] brutal-press brutal-press-dark",
    secondary:
      "bg-[#101010] text-[#F4F4F4] font-medium border-2 border-[#3F3F3F] hover:bg-[#161616] brutal-press brutal-press-secondary",
    ghost:
      "bg-transparent text-[#B0B0B0] border-2 border-transparent hover:text-[#FFE600] hover:bg-[#151515] hover:border-[#303030] transition-colors",
  };
  const sizes = {
    sm: "h-[38px] px-3.5 text-[12px] gap-2 rounded-[2px]",
    md: "h-10 px-4 text-[13px] gap-2 rounded-[2px]",
    lg: "h-[48px] px-6 text-[13.5px] gap-2.5 rounded-[2px]",
  };
  return (
    <Link
      href={href}
      onClick={() => playClick(variant === "primary" || variant === "accent" ? "heavy" : "default")}
      className={cn(
        "group inline-flex items-center justify-center uppercase font-mono tracking-[0.05em] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]",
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
              ? "text-[#080808]"
              : "text-[#FFE600]"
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
        "rounded-[14px] border-[3px] border-[#292929] bg-gradient-to-b from-[#141414] to-[#0E0E0E] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),5px_5px_0px_#000000] transition-colors hover:border-[#4A4A4A]",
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
        "h-10 w-full rounded-[4px] border-2 border-[#FFE600]/40 bg-[#0B0B0B] px-3 text-[13px] text-[#F4F4F4] placeholder:text-[#5E5E5E] outline-none transition-all hover:border-[#FFE600]/65 focus:border-[#FFE600] focus:shadow-[3px_3px_0px_#FFE600] disabled:opacity-50",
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
        "w-full rounded-[4px] border-2 border-[#FFE600]/40 bg-[#0B0B0B] p-3 text-[13px] text-[#F4F4F4] placeholder:text-[#5E5E5E] outline-none transition-all hover:border-[#FFE600]/65 focus:border-[#FFE600] focus:shadow-[3px_3px_0px_#FFE600] disabled:opacity-50",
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
        "h-10 w-full rounded-[4px] border-2 border-[#FFE600]/40 bg-[#0B0B0B] px-3 text-[13px] text-[#F4F4F4] outline-none transition-all hover:border-[#FFE600]/65 focus:border-[#FFE600] focus:shadow-[3px_3px_0px_#FFE600] disabled:opacity-50",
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
        "inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.65px] uppercase whitespace-nowrap",
        isStrong
          ? "border-[#39FF88]/70 bg-[#39FF88]/10 text-[#39FF88]"
          : isRunning
            ? "border-[#FFE600]/80 bg-[#FFE600]/10 text-[#FFE600]"
            : isFailed
              ? "border-[#FF5C5C]/60 bg-[#FF5C5C]/10 text-[#FF8A8A]"
              : "border-[#353535] bg-[#121212] text-[#A2A2A2]",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0",
          isStrong
            ? "bg-[#39FF88]"
            : isRunning
              ? "bg-[#FFE600] animate-pulse"
              : isFailed
                ? "bg-[#FF5C5C]"
                : "bg-[#666666]"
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
        "inline-flex items-center gap-2 font-mono text-[11px] font-semibold leading-[15px] tracking-[1.25px] uppercase text-[#FFE600]",
        className
      )}
    >
      <span className="inline-block h-[6px] w-[6px] bg-[#FFE600]" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-[2px] bg-[#191919]", className)}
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
    <div className="flex flex-col items-center justify-center rounded-[2px] border-2 border-dashed border-[#353535] bg-[#0B0B0B] px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[2px] border-2 border-[#353535] bg-[#141414] text-[#FFE600] shadow-[3px_3px_0px_#000]">
          <Icon size={18} />
        </div>
      )}
      <h3 className="text-[16px] font-semibold text-[#F4F4F4]">{title}</h3>
      <p className="mt-1.5 max-w-[380px] text-[13px] leading-[20px] text-[#8F8F8F]">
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
          "w-full rounded-[2px] border-2 border-[#F4F4F4] bg-[#0D0D0D] p-6 shadow-[8px_8px_0px_#FFE600]",
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b-2 border-[#292929] pb-4">
          <div>
            <h2 className="text-[18px] font-bold tracking-[-0.4px] text-[#F4F4F4]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[13px] text-[#8F8F8F]">{description}</p>
            )}
          </div>
          <button
            onClick={() => {
              playClick("tick");
              onClose();
            }}
            className="rounded-[2px] border-2 border-[#3F3F3F] bg-[#141414] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#F4F4F4] brutal-press brutal-press-secondary"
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

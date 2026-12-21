import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-[#F4F4F4] text-[#080808] hover:bg-white border border-[#F4F4F4]",
    secondary:
      "bg-[#101010] text-[#F4F4F4] border border-[#353535] hover:border-[#555555] hover:bg-[#151515]",
    ghost:
      "bg-transparent text-[#A2A2A2] border border-transparent hover:text-[#F4F4F4] hover:bg-[#151515]",
    danger:
      "bg-[#151515] text-[#F4F4F4] border border-[#4A4A4A] hover:bg-[#F4F4F4] hover:text-[#080808]",
  };
  const sizes = {
    sm: "h-8 px-3 text-[12px] gap-1.5 rounded-[5px]",
    md: "h-9 px-3.5 text-[13px] gap-2 rounded-[5px]",
    lg: "h-[46px] px-[17px] text-[14px] gap-2.5 rounded-[5px]",
  };
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F4F4F4] disabled:opacity-45",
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
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const variants = {
    primary:
      "bg-[#F4F4F4] text-[#080808] hover:bg-white border border-[#F4F4F4]",
    secondary:
      "bg-[#101010] text-[#F4F4F4] border border-[#353535] hover:border-[#555555] hover:bg-[#151515]",
    ghost:
      "bg-transparent text-[#A2A2A2] border border-transparent hover:text-[#F4F4F4]",
  };
  const sizes = {
    sm: "h-[38px] px-[13px] text-[13px] gap-2 rounded-[5px]",
    md: "h-10 px-4 text-[13px] gap-2 rounded-[5px]",
    lg: "h-[46px] px-[17px] text-[14px] gap-2.5 rounded-[5px]",
  };
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors",
        variants[variant],
        sizes[size],
        className
      )}
    >
      <span>{children}</span>
      {arrow && (
        <ArrowUpRight
          size={14}
          className={variant === "primary" ? "text-[#080808]" : "text-[#A2A2A2]"}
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
        "rounded-[6px] border border-[#292929] bg-[#0E0E0E]",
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
        "h-10 w-full rounded-[5px] border border-[#292929] bg-[#0B0B0B] px-3 text-[13px] text-[#F4F4F4] placeholder:text-[#555555] outline-none transition-colors focus:border-[#777777] disabled:opacity-50",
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
        "w-full rounded-[5px] border border-[#292929] bg-[#0B0B0B] p-3 text-[13px] text-[#F4F4F4] placeholder:text-[#555555] outline-none transition-colors focus:border-[#777777] disabled:opacity-50",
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
        "h-10 w-full rounded-[5px] border border-[#292929] bg-[#0B0B0B] px-3 text-[13px] text-[#F4F4F4] outline-none transition-colors focus:border-[#777777] disabled:opacity-50",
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
  const isRunning = ["RUNNING", "EXTRACTING", "ANALYZING", "CHUNKING", "EMBEDDING", "INDEXING", "UPDATING", "TESTING"].includes(s);
  const isFailed = ["FAILED", "REVOKED", "MISSING", "DISCONNECTED"].includes(s);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 font-mono text-[10px] tracking-[0.6px] uppercase whitespace-nowrap",
        isStrong
          ? "border-[#555555] bg-[#161616] text-[#F4F4F4]"
          : isRunning
          ? "border-[#4A4A4A] bg-[#141414] text-[#BDBDBD]"
          : isFailed
          ? "border-[#353535] bg-[#0B0B0B] text-[#A2A2A2] line-through decoration-[#555]"
          : "border-[#292929] bg-[#0D0D0D] text-[#858585]",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0",
          isStrong
            ? "bg-[#F4F4F4]"
            : isRunning
            ? "bg-[#BDBDBD] animate-pulse"
            : isFailed
            ? "bg-[#555555]"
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
        "font-mono text-[11px] leading-[15px] tracking-[1.15px] uppercase text-[#A2A2A2]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-[4px] bg-[#151515]", className)}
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
    <div className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-[#292929] bg-[#0B0B0B] px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[5px] border border-[#292929] bg-[#101010] text-[#A2A2A2]">
          <Icon size={18} />
        </div>
      )}
      <h3 className="text-[15px] font-medium text-[#F4F4F4]">{title}</h3>
      <p className="mt-1.5 max-w-[380px] text-[13px] leading-[20px] text-[#777777]">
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
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full rounded-[6px] border border-[#292929] bg-[#0D0D0D] p-6",
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#202020] pb-4">
          <div>
            <h2 className="text-[17px] font-medium tracking-[-0.3px] text-[#F4F4F4]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[13px] text-[#777777]">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded border border-[#292929] px-2 py-0.5 font-mono text-[11px] text-[#A2A2A2] hover:border-[#4A4A4A] hover:text-[#F4F4F4]"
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

"use client";

import { cn } from "@/lib/utils";

export function InfiniteMarquee({
  items,
  variant = "blue",
  className,
}: {
  items: string[];
  variant?: "blue" | "dark";
  className?: string;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div
      className={cn(
        "marquee-wrapper w-full overflow-hidden border-y select-none py-3.5",
        variant === "blue"
          ? "border-[#1E293B] bg-[#111827]/80 text-[#CBD5E1]"
          : "border-[#1E293B] bg-[#080B12] text-[#94A3B8]",
        className
      )}
    >
      <div className="animate-brutal-marquee flex items-center gap-8 text-[11px] font-semibold tracking-[0.12em]">
        {repeated.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
            <span>{item}</span>
            <span
              className={cn(
                "inline-block h-1.5 w-1.5 rounded-full",
                variant === "blue" ? "bg-[#A3E635]" : "bg-[#2563EB]"
              )}
              aria-hidden="true"
            />
          </span>
        ))}
      </div>
    </div>
  );
}

"use client";

import { cn } from "@/lib/utils";

export function InfiniteMarquee({
  items,
  variant = "yellow",
  className,
}: {
  items: string[];
  variant?: "yellow" | "dark";
  className?: string;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div
      className={cn(
        "marquee-wrapper w-full overflow-hidden border-y-2 select-none py-3",
        variant === "yellow"
          ? "border-[#080808] bg-[#FFE600] text-[#080808]"
          : "border-[#2E2E2E] bg-[#0D0D0D] text-[#F4F4F4]",
        className
      )}
    >
      <div className="animate-brutal-marquee flex items-center gap-8 font-mono text-[12px] font-bold tracking-[0.12em] uppercase">
        {repeated.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
            <span>{item}</span>
            <span
              className={cn(
                "inline-block h-2 w-2 rotate-45",
                variant === "yellow" ? "bg-[#080808]" : "bg-[#FFE600]"
              )}
              aria-hidden="true"
            />
          </span>
        ))}
      </div>
    </div>
  );
}

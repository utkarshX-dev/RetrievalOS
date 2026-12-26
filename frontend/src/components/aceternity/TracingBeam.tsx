"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

export function TracingBeam({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 45%"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div ref={ref} className={cn("relative pl-7 sm:pl-9", className)}>
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-[7px] w-[3px] bg-[#1E293B]"
      />
      <motion.div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-[7px] w-[3px] origin-top bg-[#2563EB] shadow-[0_0_10px_rgba(37,99,235,0.55)]"
        style={{ scaleY }}
      />
      <div
        aria-hidden="true"
        className="absolute -top-1 left-[2px] h-[13px] w-[13px] border-2 border-[#2563EB] bg-[#080B12]"
      />
      {children}
    </div>
  );
}

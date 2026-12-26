"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const beamPaths = [
  { d: "M-50 120 H420 L520 220 H1500", delay: 0, duration: 8.5, color: "var(--accent)" },
  { d: "M-50 280 H260 L340 200 H900 L980 280 H1500", delay: 1.8, duration: 10, color: "var(--accent-lime)" },
  { d: "M120 -20 V180 L220 280 V680", delay: 0.9, duration: 9.2, color: "var(--accent)" },
  { d: "M1180 -20 V220 L1080 320 V680", delay: 2.6, duration: 9.8, color: "var(--text-primary)" },
  { d: "M-50 480 H600 L680 400 H1500", delay: 3.4, duration: 11, color: "var(--accent)" },
];

export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <svg
        viewBox="0 0 1440 680"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.25]"
        fill="none"
      >
        {beamPaths.map((beam, i) => (
          <g key={i}>
            <path d={beam.d} stroke="var(--border)" strokeWidth="1" />
            <motion.path
              d={beam.d}
              stroke={beam.color}
              strokeWidth="1.6"
              strokeLinecap="square"
              initial={{ pathLength: 0.14, pathOffset: -0.2, opacity: 0 }}
              animate={{
                pathOffset: [0, 1.15],
                opacity: [0, 0.95, 0.95, 0],
              }}
              transition={{
                duration: beam.duration,
                delay: beam.delay,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

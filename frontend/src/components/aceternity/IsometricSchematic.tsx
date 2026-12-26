"use client";

import React, { useState } from "react";
import { motion } from "motion/react";

const dots: Array<{ cx: number; cy: number }> = [];
for (let row = 0; row < 21; row++) {
  for (let col = 0; col < 31; col++) {
    dots.push({ cx: 14 + col * 16, cy: 15 + row * 16 });
  }
}

export function IsometricSchematic() {
  const [activeLayer, setActiveLayer] = useState<number | null>(null);

  const layers = [
    { id: 0, label: "01 INGEST", desc: "Parse PDF, DOCX, MD, CSV with SHA-256 diffing", y: 0 },
    { id: 1, label: "02 ENGINEER", desc: "Agents optimize chunking, embeddings & hybrid rank", y: 47 },
    { id: 2, label: "03 DEPLOY", desc: "Serve versioned chat URLs & rate-limited REST API", y: 94 },
  ];

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111827]/90 shadow-[0_24px_72px_rgba(0,0,0,0.35)] backdrop-blur">
      <div className="flex h-12 items-center justify-between border-b border-[#1E293B] bg-[#0B1019]/80 px-5 font-mono text-[10px] font-medium tracking-[0.1em]">
        <span className="flex items-center gap-2.5 text-[#CBD5E1]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#A3E635] shadow-[0_0_10px_rgba(163,230,53,0.3)]" />
          RETRIEVAL / PIPELINE
        </span>
      </div>

      <div className="relative w-full bg-[#0B1019]">
        <svg
          viewBox="0 0 511 344"
          className="block h-auto w-full"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Interactive isometric RAG retrieval architecture diagram"
        >
          {dots.map((d, idx) => (
            <circle key={idx} cx={d.cx} cy={d.cy} r="0.85" fill="#334155" />
          ))}

          {/* Outer dashed guide route */}
          <path
            d="M29 84 H80 L118 112 M480 132 H428 L392 158 M29 306 H125 L165 268"
            stroke="#475569"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            fill="none"
          />
          <circle cx="29" cy="84" r="3" fill="#2563EB" />
          <circle cx="480" cy="132" r="3" fill="#2563EB" />
          <circle cx="29" cy="306" r="3" fill="#FFFFFF" />

          {/* Vertical connectors */}
          <line x1="255" y1="80" x2="255" y2="294" stroke="#4D4D4D" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="391" y1="140" x2="391" y2="234" stroke="#4D4D4D" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="119" y1="140" x2="119" y2="234" stroke="#4D4D4D" strokeWidth="1" strokeDasharray="3 3" />

          {/* Plane 3 — Bottom (Deploy) */}
          <g
            onMouseEnter={() => setActiveLayer(2)}
            onMouseLeave={() => setActiveLayer(null)}
            className="cursor-pointer transition-opacity"
          >
            <polygon
              points="255,174 391,234 255,294 119,234"
              fill={activeLayer === 2 ? "#111D33" : "#111827"}
              stroke={activeLayer === 2 ? "#2563EB" : "#334155"}
              strokeWidth={activeLayer === 2 ? "2" : "1.2"}
            />
            {[138, 158, 178, 198, 218, 238].map((x, idx) => (
              <line
                key={`b1-${idx}`}
                x1={x}
                y1={226 - idx * 9}
                x2={x + 136}
                y2={286 - idx * 9}
                stroke={activeLayer === 2 ? "#2563EB" : "#334155"}
                strokeWidth="0.7"
              />
            ))}
          </g>

          {/* Plane 2 — Middle (Engineer) */}
          <g
            onMouseEnter={() => setActiveLayer(1)}
            onMouseLeave={() => setActiveLayer(null)}
            className="cursor-pointer transition-opacity"
          >
            <polygon
              points="255,127 391,187 255,247 119,187"
              fill={activeLayer === 1 ? "#111D33" : "#111827"}
              stroke={activeLayer === 1 ? "#2563EB" : "#475569"}
              strokeWidth={activeLayer === 1 ? "2" : "1.2"}
            />
            {[138, 158, 178, 198, 218, 238].map((x, idx) => (
              <line
                key={`m1-${idx}`}
                x1={x}
                y1={179 - idx * 9}
                x2={x + 136}
                y2={239 - idx * 9}
                stroke={activeLayer === 1 ? "#2563EB" : "#1E293B"}
                strokeWidth="0.7"
              />
            ))}
          </g>

          {/* Plane 1 — Top (Ingest) */}
          <g
            onMouseEnter={() => setActiveLayer(0)}
            onMouseLeave={() => setActiveLayer(null)}
            className="cursor-pointer transition-opacity"
          >
            <polygon
              points="255,80 391,140 255,200 119,140"
              fill={activeLayer === 0 ? "#162745" : "#1E293B"}
              stroke={activeLayer === 0 ? "#A3E635" : "#475569"}
              strokeWidth={activeLayer === 0 ? "2.2" : "1.3"}
            />
            {[138, 158, 178, 198, 218, 238].map((x, idx) => (
              <line
                key={`t1-${idx}`}
                x1={x}
                y1={132 - idx * 9}
                x2={x + 136}
                y2={192 - idx * 9}
                stroke={activeLayer === 0 ? "#A3E635" : "#334155"}
                strokeWidth="0.7"
              />
            ))}
          </g>

          {/* Active animated retrieval signal path */}
          <motion.polyline
            points="177,131 216,149 275,123 333,149 352,140"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          />
          <motion.polyline
            points="177,131 216,149 275,123 333,149 352,140"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeDasharray="16 140"
            animate={{ strokeDashoffset: [156, -156] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
          />

          {[
            [177, 131],
            [216, 149],
            [275, 123],
            [333, 149],
            [352, 140],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.8" fill={i === 4 ? "#A3E635" : "#2563EB"} />
          ))}
        </svg>

        {activeLayer !== null && (
          <div className="pointer-events-none absolute left-3 top-3 max-w-[260px] rounded-xl border border-[#2563EB]/50 bg-[#080B12]/95 px-3.5 py-3 text-[11px] text-white shadow-[0_12px_32px_rgba(0,0,0,0.4)]">
            <div className="font-semibold text-[#93C5FD]">{layers[activeLayer].label}</div>
            <div className="mt-0.5 text-[#94A3B8]">{layers[activeLayer].desc}</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 border-t border-[#1E293B] text-[10px] font-semibold tracking-[0.04em]">
        {layers.map((l) => (
          <button
            key={l.id}
            type="button"
            onMouseEnter={() => setActiveLayer(l.id)}
            onMouseLeave={() => setActiveLayer(null)}
            onClick={() => setActiveLayer(activeLayer === l.id ? null : l.id)}
            className={`h-[42px] border-r border-[#1E293B] last:border-r-0 transition-colors ${
              activeLayer === l.id
                ? "bg-[#2563EB]/15 text-[#93C5FD]"
                : "bg-[#111827] text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}

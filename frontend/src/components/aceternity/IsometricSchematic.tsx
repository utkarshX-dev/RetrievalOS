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
    <div className="flex w-full flex-col overflow-hidden rounded-[2px] border-2 border-[#353535] bg-[#0B0B0B] shadow-[6px_6px_0px_#1E1E1E]">
      <div className="flex h-[44px] items-center justify-between border-b-2 border-[#252525] bg-[#111111] px-[18px] font-mono text-[10px] font-semibold tracking-[1.2px]">
        <span className="flex items-center gap-2 text-[#F4F4F4]">
          <span className="h-2 w-2 bg-[#39FF88] animate-pulse" />
          SYSTEM / PIPELINE
        </span>
        <span className="text-[#FFE600]">FIG. 01</span>
      </div>

      <div className="relative w-full bg-[#0B0B0B]">
        <svg
          viewBox="0 0 511 344"
          className="block h-auto w-full"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Interactive isometric RAG retrieval architecture diagram"
        >
          {dots.map((d, idx) => (
            <circle key={idx} cx={d.cx} cy={d.cy} r="0.85" fill="#2A2A2A" />
          ))}

          {/* Outer dashed guide route */}
          <path
            d="M29 84 H80 L118 112 M480 132 H428 L392 158 M29 306 H125 L165 268"
            stroke="#545454"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            fill="none"
          />
          <circle cx="29" cy="84" r="3" fill="#FFE600" />
          <circle cx="480" cy="132" r="3" fill="#39FF88" />
          <circle cx="29" cy="306" r="3" fill="#F4F4F4" />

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
              fill={activeLayer === 2 ? "#191910" : "#101010"}
              stroke={activeLayer === 2 ? "#FFE600" : "#4A4A4A"}
              strokeWidth={activeLayer === 2 ? "2" : "1.2"}
            />
            {[138, 158, 178, 198, 218, 238].map((x, idx) => (
              <line
                key={`b1-${idx}`}
                x1={x}
                y1={226 - idx * 9}
                x2={x + 136}
                y2={286 - idx * 9}
                stroke={activeLayer === 2 ? "#554D14" : "#2D2D2D"}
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
              fill={activeLayer === 1 ? "#101B14" : "#121212"}
              stroke={activeLayer === 1 ? "#39FF88" : "#707070"}
              strokeWidth={activeLayer === 1 ? "2" : "1.2"}
            />
            {[138, 158, 178, 198, 218, 238].map((x, idx) => (
              <line
                key={`m1-${idx}`}
                x1={x}
                y1={179 - idx * 9}
                x2={x + 136}
                y2={239 - idx * 9}
                stroke={activeLayer === 1 ? "#1B5230" : "#353535"}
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
              fill={activeLayer === 0 ? "#1C1A0B" : "#161616"}
              stroke={activeLayer === 0 ? "#FFE600" : "#BDBDBD"}
              strokeWidth={activeLayer === 0 ? "2.2" : "1.3"}
            />
            {[138, 158, 178, 198, 218, 238].map((x, idx) => (
              <line
                key={`t1-${idx}`}
                x1={x}
                y1={132 - idx * 9}
                x2={x + 136}
                y2={192 - idx * 9}
                stroke={activeLayer === 0 ? "#6A6012" : "#3F3F3F"}
                strokeWidth="0.7"
              />
            ))}
          </g>

          {/* Active animated retrieval signal path */}
          <motion.polyline
            points="177,131 216,149 275,123 333,149 352,140"
            fill="none"
            stroke="#FFE600"
            strokeWidth="2.4"
            strokeLinecap="square"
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
            <circle key={i} cx={x} cy={y} r="3.8" fill={i === 4 ? "#39FF88" : "#FFE600"} />
          ))}
        </svg>

        {activeLayer !== null && (
          <div className="pointer-events-none absolute top-3 left-3 max-w-[260px] rounded-[2px] border-2 border-[#FFE600] bg-[#080808]/95 px-3 py-2 font-mono text-[10.5px] text-[#F4F4F4] shadow-[3px_3px_0px_#FFE600]">
            <div className="font-bold text-[#FFE600]">{layers[activeLayer].label}</div>
            <div className="mt-0.5 text-[#BDBDBD]">{layers[activeLayer].desc}</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 border-t-2 border-[#252525] font-mono text-[10px] font-semibold tracking-[0.65px]">
        {layers.map((l) => (
          <button
            key={l.id}
            type="button"
            onMouseEnter={() => setActiveLayer(l.id)}
            onMouseLeave={() => setActiveLayer(null)}
            onClick={() => setActiveLayer(activeLayer === l.id ? null : l.id)}
            className={`h-[42px] border-r border-[#252525] last:border-r-0 transition-colors ${
              activeLayer === l.id
                ? "bg-[#FFE600] text-[#080808]"
                : "bg-[#0F0F0F] text-[#A2A2A2] hover:bg-[#191919] hover:text-[#F4F4F4]"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}

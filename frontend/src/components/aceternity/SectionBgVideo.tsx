"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const VIDEO_SRC = "/promo/textmatchcut-retrieveos.mp4";
const POSTER_SRC = "/promo/promo-poster.jpg";

export function SectionBgVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      v.pause();
      setPlaying(false);
      return;
    }
    v.play().catch(() => setPlaying(false));
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      {/* Full-bleed silently looping background reel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#080808]"
      >
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover object-center opacity-45"
        />

        {/* Editorial dark scrim so foreground copy & CTAs remain razor-sharp */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#080808] via-[#080808]/55 to-[#080808]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,8,8,0.25)_0%,rgba(8,8,8,0.82)_100%)]" />
        <div className="brutal-scanlines absolute inset-0 opacity-20" />
      </div>

      {/* Subtle corner play/pause control (sound always off) */}
      <div className="absolute right-6 bottom-6 z-20 lg:right-[104px]">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause background video" : "Play background video"}
          className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#3F3F3F] bg-[#080808]/80 px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#D6D6D6] backdrop-blur-sm transition-colors hover:border-[#F4F4F4] hover:text-[#F4F4F4]"
        >
          {playing ? <Pause size={12} /> : <Play size={12} />}
          <span className="hidden sm:inline">{playing ? "Pause" : "Play"}</span>
        </button>
      </div>
    </>
  );
}

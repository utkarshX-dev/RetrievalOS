"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { TiltedCard } from "@/components/aceternity/TiltedCard";
import { useClickSound } from "@/components/ui/SoundProvider";
import { cn } from "@/lib/utils";

const VIDEO_SRC = "/promo/textmatchcut-retrieveos.mp4";
const POSTER_SRC = "/promo/promo-poster.jpg";

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00.0";
  const s = Math.floor(sec);
  const tenths = Math.floor((sec - s) * 10);
  return `00:${String(s).padStart(2, "0")}.${tenths}`;
}

function getCutLabel(time: number) {
  if (time < 1.6) return { label: "PAPER", dot: "#F4F4F4" };
  if (time < 3.2) return { label: "CRT TERM", dot: "#39FF88" };
  return { label: "ARCHIVE", dot: "#F5E6A8" };
}

export function PromoVideoPlayer({ className }: { className?: string }) {
  const { playClick } = useClickSound();
  const videoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(4.8);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [pulseIcon, setPulseIcon] = useState<"play" | "pause" | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {
      setPlaying(false);
    });
  }, []);

  useEffect(() => {
    if (!theaterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTheaterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [theaterOpen]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    playClick("default");
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
      setPulseIcon("play");
    } else {
      v.pause();
      setPlaying(false);
      setPulseIcon("pause");
    }
    window.setTimeout(() => setPulseIcon(null), 420);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    playClick("heavy");
    const next = !muted;
    v.muted = next;
    setMuted(next);
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    }
  };

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    playClick("tick");
    v.currentTime = 0;
    v.play().catch(() => {});
    setPlaying(true);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = ratio * duration;
    setProgress(ratio * 100);
    setCurrentTime(ratio * duration);
    playClick("tick");
  };

  const openTheater = () => {
    playClick("heavy");
    videoRef.current?.pause();
    setPlaying(false);
    setTheaterOpen(true);
  };

  const closeTheater = () => {
    playClick("tick");
    setTheaterOpen(false);
    window.setTimeout(() => {
      videoRef.current?.play().catch(() => {});
      setPlaying(true);
    }, 100);
  };

  const cut = getCutLabel(currentTime);

  return (
    <>
      <TiltedCard maxTilt={5} className={cn("mx-auto w-full max-w-[332px]", className)}>
        <div className="relative">
          {/* Decorative offset brutalist backing card */}
          <div
            aria-hidden="true"
            className="absolute -right-2.5 -bottom-2.5 inset-0 rounded-[2px] border-2 border-[#080808] bg-[#FFE600] -z-10"
          />

          <div className="overflow-hidden rounded-[2px] border-2 border-[#F4F4F4] bg-[#0B0B0B]">
            {/* Top brutalist bezel */}
            <div className="flex h-10 items-center justify-between border-b-2 border-[#292929] bg-[#121212] px-3 font-mono text-[10px] font-semibold tracking-[0.08em]">
              <div className="flex items-center gap-2 text-[#F4F4F4]">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    playing ? "bg-[#39FF88] animate-pulse" : "bg-[#FFE600]"
                  )}
                />
                <span>PROMO_REEL.MP4</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#A2A2A2]">
                <span
                  className="inline-block h-1.5 w-1.5"
                  style={{ backgroundColor: cut.dot }}
                />
                <span>{cut.label}</span>
              </div>
            </div>

            {/* 9:16 Vertical Video Viewport */}
            <div
              className="group relative aspect-[9/16] w-full cursor-pointer overflow-hidden bg-black"
              onClick={togglePlay}
            >
              <video
                ref={videoRef}
                src={VIDEO_SRC}
                poster={POSTER_SRC}
                autoPlay
                loop
                muted={muted}
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const d = e.currentTarget.duration;
                  if (Number.isFinite(d) && d > 0) setDuration(d);
                }}
                onTimeUpdate={(e) => {
                  const ct = e.currentTarget.currentTime;
                  const d = e.currentTarget.duration || duration || 4.8;
                  setCurrentTime(ct);
                  setProgress(Math.min(100, (ct / d) * 100));
                }}
                className="h-full w-full object-cover"
              />

              {/* Subtle CRT scanline texture */}
              <div
                aria-hidden="true"
                className="brutal-scanlines pointer-events-none absolute inset-0 opacity-35"
              />

              {/* Corner viewfinder crop marks */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-2.5">
                <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 border-[#FFE600]" />
                <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 border-[#FFE600]" />
                <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 border-[#FFE600]" />
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b-2 border-r-2 border-[#FFE600]" />
              </div>

              {/* Floating sound CTA badge when muted */}
              <AnimatePresence>
                {muted && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMute();
                    }}
                    className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-[2px] border-2 border-[#080808] bg-[#FFE600] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#080808] shadow-[3px_3px_0px_#080808] brutal-press active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#080808]"
                  >
                    <VolumeX size={12} strokeWidth={2.5} />
                    <span>TAP FOR AUDIO</span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Bottom caption strip */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3.5 pt-10 pb-3">
                <div className="flex items-end justify-between gap-2 font-mono text-[10px] text-[#F4F4F4]">
                  <span className="bg-[#080808]/90 border border-[#353535] px-1.5 py-0.5 uppercase tracking-[0.06em]">
                    9:16 // TEXT MATCH CUT
                  </span>
                  <span className="bg-[#080808]/90 border border-[#353535] px-1.5 py-0.5 text-[#FFE600]">
                    1080×1920
                  </span>
                </div>
              </div>

              {/* Center click feedback ripple */}
              <AnimatePresence>
                {pulseIcon && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.25 }}
                    transition={{ duration: 0.25 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-[2px] border-2 border-[#080808] bg-[#FFE600] text-[#080808] shadow-[4px_4px_0px_#080808]">
                      {pulseIcon === "play" ? <Play size={22} fill="currentColor" /> : <Pause size={22} fill="currentColor" />}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Interactive progress scrubber */}
            <div
              onClick={handleScrub}
              role="slider"
              aria-label="Seek promo video"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration * 10)}
              aria-valuenow={Math.round(currentTime * 10)}
              tabIndex={0}
              className="group/bar relative h-3 w-full cursor-pointer border-y-2 border-[#292929] bg-[#161616]"
            >
              <div
                className="h-full bg-[#FFE600] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Clicky tactile transport controls */}
            <div className="flex items-center justify-between gap-2 bg-[#0F0F0F] px-2.5 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause promo video" : "Play promo video"}
                  className="flex h-8 w-8 items-center justify-center rounded-[2px] border-2 border-[#3F3F3F] bg-[#161616] text-[#F4F4F4] brutal-press brutal-press-secondary"
                >
                  {playing ? <Pause size={13} strokeWidth={2.5} /> : <Play size={13} strokeWidth={2.5} />}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute promo video" : "Mute promo video"}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-[2px] border-2 brutal-press",
                    !muted
                      ? "border-[#FFE600] bg-[#FFE600] text-[#080808] shadow-[2px_2px_0px_#F4F4F4]"
                      : "border-[#3F3F3F] bg-[#161616] text-[#F4F4F4] brutal-press-secondary"
                  )}
                >
                  {muted ? <VolumeX size={13} strokeWidth={2.4} /> : <Volume2 size={13} strokeWidth={2.4} />}
                </button>
                <button
                  type="button"
                  onClick={replay}
                  aria-label="Replay promo video"
                  className="flex h-8 w-8 items-center justify-center rounded-[2px] border-2 border-[#3F3F3F] bg-[#161616] text-[#F4F4F4] brutal-press brutal-press-secondary"
                >
                  <RotateCcw size={13} strokeWidth={2.4} />
                </button>
              </div>

              <span className="font-mono text-[10px] font-medium tabular-nums text-[#BDBDBD]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <button
                type="button"
                onClick={openTheater}
                aria-label="Expand promo video"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border-2 border-[#3F3F3F] bg-[#161616] text-[#FFE600] brutal-press brutal-press-secondary"
              >
                <Maximize2 size={13} strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>
      </TiltedCard>

      {/* Fullscreen Theater Lightbox Modal */}
      <AnimatePresence>
        {theaterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
            onClick={closeTheater}
          >
            <motion.div
              initial={{ scale: 0.92, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[430px] flex-col overflow-hidden rounded-[2px] border-2 border-[#FFE600] bg-[#0B0B0B] shadow-[10px_10px_0px_#FFE600]"
            >
              <div className="flex h-11 items-center justify-between border-b-2 border-[#292929] bg-[#121212] px-4 font-mono text-[11px] font-bold">
                <span className="flex items-center gap-2 text-[#FFE600]">
                  <span className="h-2 w-2 bg-[#39FF88] animate-pulse" />
                  THEATER // TEXTMATCHCUT-RETRIEVEOS.MP4
                </span>
                <button
                  type="button"
                  onClick={closeTheater}
                  aria-label="Close theater modal"
                  className="flex h-7 w-7 items-center justify-center rounded-[2px] border-2 border-[#3F3F3F] bg-[#1A1A1A] text-[#F4F4F4] brutal-press brutal-press-secondary"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
              <div className="relative aspect-[9/16] max-h-[78vh] w-full bg-black">
                <video
                  ref={modalVideoRef}
                  src={VIDEO_SRC}
                  poster={POSTER_SRC}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="h-full w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

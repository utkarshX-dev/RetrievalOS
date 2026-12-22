"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  playClick: (pitch?: "default" | "heavy" | "tick") => void;
}

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  toggle: () => {},
  playClick: () => {},
});

export function useClickSound() {
  return useContext(SoundContext);
}

const STORAGE_KEY = "retriveos_sfx_enabled";

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "1") setEnabled(true);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const getAudioCtx = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const synthClick = useCallback(
    (pitch: "default" | "heavy" | "tick" = "default") => {
      const ctx = getAudioCtx();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      const startFreq = pitch === "heavy" ? 210 : pitch === "tick" ? 1100 : 620;
      const endFreq = pitch === "heavy" ? 58 : pitch === "tick" ? 320 : 120;
      const duration = pitch === "heavy" ? 0.055 : pitch === "tick" ? 0.018 : 0.032;
      const peakGain = pitch === "heavy" ? 0.14 : pitch === "tick" ? 0.06 : 0.09;

      osc.type = pitch === "tick" ? "triangle" : "square";
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(pitch === "tick" ? 2400 : 1400, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.005);
    },
    [getAudioCtx]
  );

  const playClick = useCallback(
    (pitch: "default" | "heavy" | "tick" = "default") => {
      if (!enabled) return;
      synthClick(pitch);
    },
    [enabled, synthClick]
  );

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      if (next) {
        // Audible confirmation when turning mechanical click SFX on
        synthClick("heavy");
      }
      return next;
    });
  }, [synthClick]);

  return (
    <SoundContext.Provider value={{ enabled, toggle, playClick }}>
      {children}
    </SoundContext.Provider>
  );
}

"use client";

import { useEffect } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import Lenis from "lenis";

export function ScrollProgress({ smooth = true }: { smooth?: boolean }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!smooth) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [smooth]);

  return (
    <motion.div
      aria-hidden="true"
      className="theme-scroll-progress fixed top-0 left-0 right-0 z-50 h-[3px] origin-left pointer-events-none"
      style={{ scaleX }}
    />
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import type { Theme } from "@/lib/types";
import { GiftScene } from "./GiftScene";

export const OPENING_MS = 1200;
const REDUCED_MS = 300;

export interface GiftOpeningProps {
  theme?: Theme;
  onDone: () => void;
}

/** S10: lid opens, red/white/silver confetti, warm flash, then hands over to the card (~1.2 s). */
export function GiftOpening({ theme, onDone }: GiftOpeningProps) {
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    let cancelled = false;
    if (!reduced) {
      void import("canvas-confetti").then(({ default: confetti }) => {
        if (cancelled) return;
        void confetti({
          particleCount: 90,
          spread: 80,
          startVelocity: 38,
          origin: { y: 0.6 },
          colors: ["#c8102e", "#ffffff", "#c0c0c8"],
          disableForReducedMotion: true,
        });
      });
    }
    const timer = window.setTimeout(onDone, reduced ? REDUCED_MS : OPENING_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // onDone is intentionally read once: the sequence runs a single time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <div data-testid="gift-opening">
      <GiftScene theme={theme} open={!reduced} disabled />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50"
        style={{ backgroundColor: "#fff3d6" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: reduced ? [0, 0.6] : [0, 0, 0.85, 0] }}
        transition={{ duration: reduced ? REDUCED_MS / 1000 : OPENING_MS / 1000, times: reduced ? undefined : [0, 0.35, 0.6, 1] }}
      />
    </div>
  );
}

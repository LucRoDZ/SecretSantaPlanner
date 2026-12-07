"use client";

import { useReducedMotion } from "framer-motion";
import { t } from "@/lib/i18n";
import type { Theme } from "@/lib/types";
import { GiftBox } from "./GiftBox";
import { Snow } from "./Snow";

export interface GiftSceneProps {
  theme?: Theme;
  onOpen?: () => void;
  /** Lid lifted: used by the opening sequence. */
  open?: boolean;
  disabled?: boolean;
}

/** S09: full-screen closed gift. The only gradient of the app lives here. */
export function GiftScene({ theme, onOpen, open = false, disabled = false }: GiftSceneProps) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div
      data-theme={theme}
      className="fixed inset-0 z-40 flex flex-col items-center justify-between overflow-hidden px-6 py-16 text-white"
      style={{
        background:
          "linear-gradient(to bottom, color-mix(in srgb, var(--color-accent) 55%, black), color-mix(in srgb, var(--color-accent) 30%, black) 70%, color-mix(in srgb, var(--color-accent) 15%, black))",
      }}
    >
      {reduced ? null : <Snow />}
      <div className="relative max-w-[320px] self-start">
        <h1 className="font-voice text-large-title">{t("reveal.title")}</h1>
        <p className="mt-3 text-body text-white/80">{t("reveal.subtitle")}</p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        disabled={disabled}
        aria-label={t("reveal.tapToOpen")}
        className="relative flex flex-col items-center gap-4 rounded-sheet p-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <GiftBox sway={!reduced} open={open} className="w-56" />
        <span aria-hidden className="text-body font-semibold">
          {t("reveal.tapToOpen")}
        </span>
      </button>
    </div>
  );
}

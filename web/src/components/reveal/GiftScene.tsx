"use client";

import { useReducedMotion } from "framer-motion";
import { PageTitle } from "@/components/ui/PageTitle";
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

/** S09: a white screen, the closed gift centred, a little light grey snow. */
export function GiftScene({ theme, onOpen, open = false, disabled = false }: GiftSceneProps) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div
      data-theme={theme}
      className="fixed inset-0 z-40 flex flex-col items-center overflow-hidden bg-bg px-5 pb-16 pt-[calc(env(safe-area-inset-top)+72px)] text-text"
    >
      {reduced ? null : <Snow />}
      <div className="relative w-full max-w-[480px]">
        <PageTitle sub={t("reveal.subtitle")}>{t("reveal.title")}</PageTitle>
      </div>
      <div className="relative flex flex-1 items-center py-12">
        <button
          type="button"
          onClick={onOpen}
          disabled={disabled}
          aria-label={t("reveal.tapToOpen")}
          className="flex flex-col items-center gap-6 rounded-tile p-4 transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <GiftBox sway={!reduced} open={open} className="w-72" />
          <span aria-hidden className="text-body font-semibold text-text-2">
            {t("reveal.tapToOpen")}
          </span>
        </button>
      </div>
    </div>
  );
}

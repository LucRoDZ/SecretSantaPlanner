"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { ActionBar } from "@/components/ui/ActionBar";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import { formatAmount } from "@/lib/money";
import type { Reveal } from "@/lib/types";

export interface DrawCardProps {
  reveal: Reveal;
  onDone: () => void;
}

/** The one line that tells the giver what to do, budget included. */
export function missionLine(name: string, { budget_min: min, budget_max: max, currency }: Reveal): string {
  if (min !== null && max !== null) {
    return t("reveal.missionBoth", { name, min: formatAmount(min, currency), max: formatAmount(max, currency) });
  }
  if (max !== null) return t("reveal.missionMax", { name, amount: formatAmount(max, currency) });
  if (min !== null) return t("reveal.missionMin", { name, amount: formatAmount(min, currency) });
  return t("reveal.missionNone", { name });
}

/** S11: a paper gift tag with the receiver's name and the mission, then their wishlist. */
export function DrawCard({ reveal, onDone }: DrawCardProps) {
  const reduced = useReducedMotion() ?? false;
  const { receiver, receiver_wishlist: wishlist } = reveal;
  const name = receiver.is_deleted ? t("common.deletedUser") : receiver.display_name;
  const ideas = wishlist?.trim() ? wishlist : null;
  // The gift button that had focus is gone: move focus to the name so it is announced.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <motion.section
      data-testid="draw-card"
      className="flex min-h-dvh flex-col gap-8 pb-8 pt-6"
      style={{ perspective: 800 }}
      initial={reduced ? { opacity: 0 } : { rotateY: 90, opacity: 0 }}
      animate={reduced ? { opacity: 1 } : { rotateY: 0, opacity: 1 }}
      transition={{ duration: reduced ? 0.2 : 0.5, ease: "easeOut" }}
    >
      <div className="flex flex-col items-center">
        {/* the tag's string */}
        <span aria-hidden className="h-10 w-px bg-accent" />
        <div className="gift-tag relative w-full bg-surface-2 px-6 pb-8 pt-12">
          <span aria-hidden className="absolute left-1/2 top-4 size-4 -translate-x-1/2 rounded-full bg-bg" />
          <div className="flex flex-col items-center gap-3 text-center">
            <Avatar size="L" name={name} src={receiver.is_deleted ? null : receiver.avatar_url} />
            <p className="text-body text-text-2">{t("reveal.givingTo")}</p>
            <h2
              ref={heading}
              tabIndex={-1}
              className="font-voice text-[36px] font-bold leading-[1.1] tracking-tight text-text focus:outline-none"
            >
              {name}
            </h2>
          </div>
          <hr aria-hidden className="my-6 border-t border-dashed border-track" />
          <p className="text-center text-body font-semibold text-text">{missionLine(name, reveal)}</p>
        </div>
      </div>
      <section className="flex flex-col gap-2">
        <h3 className="font-voice text-title font-semibold text-text">{t("reveal.ideasLabel")}</h3>
        {ideas ? (
          <p className="whitespace-pre-line text-body text-text">{ideas}</p>
        ) : (
          <div className="flex flex-col gap-1">
            <p className="text-body font-semibold text-text">{t("reveal.noIdeasTitle")}</p>
            <p className="text-body text-text-2">{t("reveal.noIdeas")}</p>
          </div>
        )}
      </section>
      <ActionBar>
        <Button onClick={onDone}>{t("reveal.gotIt")}</Button>
      </ActionBar>
    </motion.section>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { ActionBar } from "@/components/ui/ActionBar";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Tile } from "@/components/ui/Tile";
import { t } from "@/lib/i18n";
import { formatBudget } from "@/lib/money";
import type { Reveal } from "@/lib/types";

export interface DrawCardProps {
  reveal: Reveal;
  onDone: () => void;
}

/** S11: the receiver, their budget and gift ideas. The card turns over unless motion is reduced. */
export function DrawCard({ reveal, onDone }: DrawCardProps) {
  const reduced = useReducedMotion() ?? false;
  const { receiver, receiver_wishlist: wishlist } = reveal;
  const budget = formatBudget(reveal);
  const name = receiver.is_deleted ? t("common.deletedUser") : receiver.display_name;
  const ideas = wishlist?.trim() ? wishlist : null;
  // The gift button that had focus is gone: move focus to the name so it is announced.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <motion.section
      data-testid="draw-card"
      className="flex min-h-dvh flex-col gap-6 pb-8 pt-16"
      style={{ perspective: 800 }}
      initial={reduced ? { opacity: 0 } : { rotateY: 90, opacity: 0 }}
      animate={reduced ? { opacity: 1 } : { rotateY: 0, opacity: 1 }}
      transition={{ duration: reduced ? 0.2 : 0.5, ease: "easeOut" }}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <Avatar size="L" name={name} src={receiver.is_deleted ? null : receiver.avatar_url} />
        <p className="text-body text-text-2">{t("reveal.givingTo")}</p>
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-large-title font-bold leading-[1.05] tracking-tight text-text focus:outline-none"
        >
          {name}
        </h2>
      </div>
      <Tile label={t("reveal.budgetLabel")} value={budget === null ? t("group.noBudget") : budget} />
      <section className="flex flex-col gap-2 rounded-tile bg-surface-2 p-4">
        <h3 className="text-secondary text-text-2">{t("reveal.ideasLabel")}</h3>
        {ideas ? (
          <p className="whitespace-pre-line text-body text-text">{ideas}</p>
        ) : (
          <p className="text-body text-text-2">{t("reveal.noIdeas")}</p>
        )}
      </section>
      <ActionBar>
        <Button onClick={onDone}>{t("reveal.gotIt")}</Button>
      </ActionBar>
    </motion.section>
  );
}

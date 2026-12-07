"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ActionBar } from "@/components/ui/ActionBar";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

export interface DrawStatusProps {
  groupId: string;
  /** The caller has seen their draw: "See my draw again", else "Open my gift". */
  opened: boolean;
  /** Extra bottom actions (the organiser's cancellation). */
  children?: ReactNode;
}

/** S12: the draw is done. The primary action lives in the bottom bar. */
export function DrawStatus({ groupId, opened, children }: DrawStatusProps) {
  return (
    <>
      <div className="flex flex-col items-start gap-1">
        <h2 className="text-title font-semibold text-text">{t("draw.doneTitle")}</h2>
        <p className="text-body text-text-2">{t("draw.doneBody")}</p>
      </div>
      <ActionBar>
        <Link href={`/groups/${groupId}/reveal`} className={buttonClasses("primary")}>
          {opened ? t("draw.seeAgain") : t("draw.openGift")}
        </Link>
        {children}
      </ActionBar>
    </>
  );
}

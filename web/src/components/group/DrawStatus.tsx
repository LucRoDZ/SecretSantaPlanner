"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

/** S12. opened: the caller has seen their draw ("See my draw again"), else "Open my gift". */
export function DrawStatus({ groupId, opened }: { groupId: string; opened: boolean }) {
  return (
    <div className="flex flex-col items-start gap-3 px-4">
      <h2 className="font-voice text-title text-text">{t("draw.doneTitle")}</h2>
      <p className="text-body text-text-2">{t("draw.doneBody")}</p>
      <Link href={`/groups/${groupId}/reveal`} className={buttonClasses("primary")}>
        {opened ? t("draw.seeAgain") : t("draw.openGift")}
      </Link>
    </div>
  );
}

"use client";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { t } from "@/lib/i18n";

/** Organiser only: how many members have opened their gift, under the status line. */
export function OpenProgress({ opened, total }: { opened: number; total: number }) {
  const all = total > 0 && opened >= total;
  return (
    <div className="mt-1 flex flex-col gap-2">
      <p className="text-body text-text-2">{all ? t("draw.allOpened") : t("draw.openedOf", { opened, total })}</p>
      <ProgressBar value={opened} max={total} label={t("draw.progressLabel")} className="bg-track" />
    </div>
  );
}

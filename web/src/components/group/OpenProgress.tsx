"use client";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { t } from "@/lib/i18n";

export function OpenProgress({ opened, total }: { opened: number; total: number }) {
  const all = total > 0 && opened >= total;
  return (
    <div className="flex flex-col gap-2 px-4">
      <p className="text-body text-text">
        {all ? t("draw.allOpened") : t("draw.progress", { opened, total })}
      </p>
      <ProgressBar value={opened} max={total} label={t("draw.progressLabel")} />
    </div>
  );
}

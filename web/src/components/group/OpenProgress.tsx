"use client";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { Tile } from "@/components/ui/Tile";
import { t } from "@/lib/i18n";

/** Organiser only: how many members have opened their gift, as a tile. */
export function OpenProgress({ opened, total }: { opened: number; total: number }) {
  const all = total > 0 && opened >= total;
  return (
    <Tile
      label={t("draw.progressTileLabel")}
      value={
        <>
          <span className="block">{all ? t("draw.allOpened") : t("draw.openedOf", { opened, total })}</span>
          <ProgressBar value={opened} max={total} label={t("draw.progressLabel")} className="mt-3 bg-surface-3" />
        </>
      }
    />
  );
}

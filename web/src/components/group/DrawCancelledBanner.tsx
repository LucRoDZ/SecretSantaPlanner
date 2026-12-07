"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { cancelBannerKey } from "@/lib/draw";
import { t } from "@/lib/i18n";

export function DrawCancelledBanner({ groupId, cancelledAt }: { groupId: string; cancelledAt: string }) {
  const key = cancelBannerKey(groupId, cancelledAt);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(key) !== null);
    } catch {
      setDismissed(false);
    }
  }, [key]);

  if (dismissed) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(key, "1");
    } catch {
      // Storage unavailable: the banner still closes for this visit.
    }
    setDismissed(true);
  }

  return (
    <div role="status" className="mx-4 flex items-start gap-3 rounded-sheet bg-surface-2 p-4">
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-voice text-title text-text">{t("draw.cancelledBanner")}</p>
        <p className="text-secondary text-text-2">{t("draw.cancelledBannerHint")}</p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t("draw.dismissBanner")}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-text-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        <X aria-hidden className="size-5" />
      </button>
    </div>
  );
}

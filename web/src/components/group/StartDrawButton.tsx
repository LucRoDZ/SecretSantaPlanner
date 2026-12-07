"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import { MIN_DRAW_MEMBERS } from "@/lib/types";
import { DrawConfirmSheet } from "./DrawConfirmSheet";

export function StartDrawButton({ groupId, memberCount }: { groupId: string; memberCount: number }) {
  const [confirming, setConfirming] = useState(false);
  const hintId = useId();
  const enough = memberCount >= MIN_DRAW_MEMBERS;
  return (
    <div className="flex flex-col gap-2 px-4">
      <Button
        disabled={!enough}
        aria-describedby={enough ? undefined : hintId}
        onClick={() => setConfirming(true)}
      >
        {t("draw.start")}
      </Button>
      {enough ? null : (
        <p id={hintId} className="text-secondary text-text-2">
          {t("draw.needMore", { min: MIN_DRAW_MEMBERS })}
        </p>
      )}
      <DrawConfirmSheet
        groupId={groupId}
        memberCount={memberCount}
        open={confirming}
        onOpenChange={setConfirming}
      />
    </div>
  );
}

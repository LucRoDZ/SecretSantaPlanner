"use client";

import { useState, type ReactNode } from "react";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import { MIN_DRAW_MEMBERS } from "@/lib/types";
import { DrawConfirmSheet } from "./DrawConfirmSheet";

export interface StartDrawButtonProps {
  groupId: string;
  memberCount: number;
  /** A secondary action under the button (share the link again). */
  children?: ReactNode;
}

/** The organiser's primary action, in the bottom bar. Disabled, it says how many people are missing. */
export function StartDrawButton({ groupId, memberCount, children }: StartDrawButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const missing = MIN_DRAW_MEMBERS - memberCount;
  const enough = missing <= 0;
  return (
    <ActionBar>
      <Button disabled={!enough} onClick={() => setConfirming(true)}>
        {enough
          ? t("draw.start")
          : missing === 1
            ? t("draw.needMorePerson")
            : t("draw.needMorePeople", { count: missing })}
      </Button>
      {children}
      <DrawConfirmSheet
        groupId={groupId}
        memberCount={memberCount}
        open={confirming}
        onOpenChange={setConfirming}
      />
    </ActionBar>
  );
}

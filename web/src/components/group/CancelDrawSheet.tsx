"use client";

import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useCancelDraw } from "@/lib/draw";
import { t } from "@/lib/i18n";

export interface CancelDrawSheetProps {
  groupId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CancelDrawSheet({ groupId, open, onOpenChange }: CancelDrawSheetProps) {
  const cancel = useCancelDraw(groupId);
  return (
    <ConfirmSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("draw.cancelTitle")}
      consequence={t("draw.cancelConsequence")}
      confirmLabel={t("draw.cancelConfirm")}
      tone="danger"
      onConfirm={async () => {
        await cancel.mutateAsync();
      }}
    />
  );
}

"use client";

import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useStartDraw } from "@/lib/draw";
import { t } from "@/lib/i18n";

export interface DrawConfirmSheetProps {
  groupId: string;
  memberCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DrawConfirmSheet({ groupId, memberCount, open, onOpenChange }: DrawConfirmSheetProps) {
  const start = useStartDraw(groupId);
  return (
    <ConfirmSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("draw.confirmTitle")}
      consequence={t("draw.confirmConsequence", { count: memberCount })}
      confirmLabel={t("draw.confirm")}
      onConfirm={async () => {
        await start.mutateAsync();
      }}
    />
  );
}

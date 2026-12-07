"use client";

import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useRemoveMember } from "@/lib/groups";
import { t } from "@/lib/i18n";

export interface LeaveGroupSheetProps {
  groupId: string;
  groupName: string;
  meId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLeft: () => void;
}

/** A member leaves by removing themselves (R19 with their own id). */
export function LeaveGroupSheet({
  groupId,
  groupName,
  meId,
  open,
  onOpenChange,
  onLeft,
}: LeaveGroupSheetProps) {
  const remove = useRemoveMember(groupId);
  return (
    <ConfirmSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("waitingRoom.leaveTitle", { name: groupName })}
      consequence={t("waitingRoom.leaveConsequence")}
      confirmLabel={t("waitingRoom.leaveConfirm")}
      tone="danger"
      onConfirm={async () => {
        await remove.mutateAsync(meId);
        onLeft();
      }}
    />
  );
}

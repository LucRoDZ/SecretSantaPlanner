"use client";

import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useDeleteGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

export interface DeleteGroupSheetProps {
  groupId: string;
  groupName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

/** The admin must type the exact group name before the button wakes up. */
export function DeleteGroupSheet({
  groupId,
  groupName,
  open,
  onOpenChange,
  onDeleted,
}: DeleteGroupSheetProps) {
  const del = useDeleteGroup(groupId);
  return (
    <ConfirmSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("groupSettings.deleteTitle", { name: groupName })}
      consequence={t("groupSettings.deleteConsequence")}
      confirmLabel={t("groupSettings.deleteConfirm")}
      confirmText={groupName}
      tone="danger"
      onConfirm={async () => {
        await del.mutateAsync();
        onDeleted();
      }}
    />
  );
}

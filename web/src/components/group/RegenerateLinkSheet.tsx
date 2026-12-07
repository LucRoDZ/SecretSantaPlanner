"use client";

import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useRegenerateInvite } from "@/lib/groups";
import { t } from "@/lib/i18n";

export interface RegenerateLinkSheetProps {
  groupId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the new code once the old link is dead. */
  onRegenerated?: (code: string) => void;
}

export function RegenerateLinkSheet({
  groupId,
  open,
  onOpenChange,
  onRegenerated,
}: RegenerateLinkSheetProps) {
  const regenerate = useRegenerateInvite(groupId);
  return (
    <ConfirmSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("groupSettings.regenerateTitle")}
      consequence={t("groupSettings.regenerateConsequence")}
      confirmLabel={t("groupSettings.regenerateConfirm")}
      onConfirm={async () => {
        const { invite_code } = await regenerate.mutateAsync();
        onRegenerated?.(invite_code);
      }}
    />
  );
}

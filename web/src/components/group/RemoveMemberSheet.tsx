"use client";

import { useRef } from "react";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useRemoveMember } from "@/lib/groups";
import { t } from "@/lib/i18n";
import type { Member } from "@/lib/types";

export interface RemoveMemberSheetProps {
  groupId: string;
  /** The member to remove; the sheet is open while it is set. */
  member: Member | null;
  onOpenChange: (open: boolean) => void;
}

export function RemoveMemberSheet({ groupId, member, onOpenChange }: RemoveMemberSheetProps) {
  const remove = useRemoveMember(groupId);
  // Keep the last member so the title does not blank out while the sheet slides away.
  const last = useRef<Member | null>(null);
  if (member) last.current = member;
  const shown = member ?? last.current;
  const name = shown
    ? shown.is_deleted
      ? t("common.deletedUser")
      : shown.display_name
    : "";

  return (
    <ConfirmSheet
      open={member !== null}
      onOpenChange={onOpenChange}
      title={t("waitingRoom.removeTitle", { name })}
      consequence={t("waitingRoom.removeConsequence")}
      confirmLabel={t("waitingRoom.removeConfirm")}
      tone="danger"
      onConfirm={async () => {
        if (shown) await remove.mutateAsync(shown.user_id);
      }}
    />
  );
}

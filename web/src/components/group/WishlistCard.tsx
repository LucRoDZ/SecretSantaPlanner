"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { TextArea } from "@/components/ui/TextArea";
import { ApiError } from "@/lib/api";
import { useUpdateMyMembership } from "@/lib/groups";
import { t } from "@/lib/i18n";

const MAX = 1000;

export interface WishlistCardProps {
  groupId: string;
  wishlist: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The wishlist editor, in a sheet opened from the "My wishlist" row. */
export function WishlistCard({ groupId, wishlist, open, onOpenChange }: WishlistCardProps) {
  const update = useUpdateMyMembership(groupId);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!open) return;
    setDraft(wishlist ?? "");
    setError(undefined);
    // Only a fresh opening resets the draft: a refetch must not erase what is being typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function save() {
    setError(undefined);
    try {
      await update.mutateAsync({ wishlist: draft.trim() === "" ? null : draft });
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("waitingRoom.wishlistSaveFailed"));
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("waitingRoom.wishlistLabel")}>
      <div className="flex flex-col gap-3 pt-2">
        <TextArea
          label={t("waitingRoom.wishlistFieldLabel")}
          value={draft}
          maxLength={MAX}
          showCount
          error={error}
          disabled={update.isPending}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Button loading={update.isPending} onClick={save}>
          {t("waitingRoom.wishlistSave")}
        </Button>
        <Button variant="ghost" disabled={update.isPending} onClick={() => onOpenChange(false)}>
          {t("ui.cancel")}
        </Button>
      </div>
    </Sheet>
  );
}

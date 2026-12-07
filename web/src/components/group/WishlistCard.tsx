"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextArea } from "@/components/ui/TextArea";
import { ApiError } from "@/lib/api";
import { useUpdateMyMembership } from "@/lib/groups";
import { t } from "@/lib/i18n";

const MAX = 1000;

export interface WishlistCardProps {
  groupId: string;
  wishlist: string | null;
}

export function WishlistCard({ groupId, wishlist }: WishlistCardProps) {
  const update = useUpdateMyMembership(groupId);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();

  function startEditing() {
    setDraft(wishlist ?? "");
    setError(undefined);
    setEditing(true);
  }

  async function save() {
    setError(undefined);
    try {
      await update.mutateAsync({ wishlist: draft.trim() === "" ? null : draft });
      setEditing(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("waitingRoom.wishlistSaveFailed"));
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-sheet bg-surface p-4">
      {editing ? (
        <>
          <TextArea
            label={t("waitingRoom.wishlistLabel")}
            value={draft}
            maxLength={MAX}
            showCount
            error={error}
            disabled={update.isPending}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex gap-3">
            <Button loading={update.isPending} onClick={save}>
              {t("waitingRoom.wishlistSave")}
            </Button>
            <Button variant="ghost" disabled={update.isPending} onClick={() => setEditing(false)}>
              {t("ui.cancel")}
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-body font-semibold text-text">{t("waitingRoom.wishlistLabel")}</h2>
          {wishlist ? (
            <p className="whitespace-pre-wrap text-body text-text">{wishlist}</p>
          ) : (
            <p className="text-body text-text-2">{t("waitingRoom.wishlistEmpty")}</p>
          )}
          <Button variant="secondary" onClick={startEditing}>
            {t("waitingRoom.wishlistEdit")}
          </Button>
        </>
      )}
    </section>
  );
}

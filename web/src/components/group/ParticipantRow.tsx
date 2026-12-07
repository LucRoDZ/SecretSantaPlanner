"use client";

import { UserMinus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { t } from "@/lib/i18n";
import type { Member } from "@/lib/types";

export interface ParticipantRowProps {
  member: Member;
  isYou: boolean;
  /** Present only when the caller may remove this member. */
  onRemove?: () => void;
}

export function ParticipantRow({ member, isYou, onRemove }: ParticipantRowProps) {
  const name = member.is_deleted ? t("common.deletedUser") : member.display_name;
  return (
    <li className="flex min-h-14 items-center gap-3 px-4 py-2">
      <Avatar name={name} src={member.is_deleted ? null : member.avatar_url} size="S" />
      <span className="min-w-0 flex-1 truncate text-body text-text">{name}</span>
      {isYou ? <span className="text-secondary text-text-2">{t("group.you")}</span> : null}
      {member.is_admin ? <Badge>{t("group.adminBadge")}</Badge> : null}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t("waitingRoom.removeMember", { name })}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-danger focus-visible:outline-2 focus-visible:outline-accent"
        >
          <UserMinus aria-hidden className="size-5" />
        </button>
      ) : null}
    </li>
  );
}

"use client";

import { AvatarStack } from "@/components/ui/AvatarStack";
import { t } from "@/lib/i18n";
import type { Member } from "@/lib/types";
import { ParticipantRow } from "./ParticipantRow";

export interface ParticipantListProps {
  members: Member[];
  meId: string | undefined;
  /** Admin of an open group: a remove button on every row but their own. */
  canRemove?: boolean;
  onRemove?: (member: Member) => void;
}

export function ParticipantList({ members, meId, canRemove = false, onRemove }: ParticipantListProps) {
  const people = members.map((m) => ({
    name: m.is_deleted ? t("common.deletedUser") : m.display_name,
    src: m.is_deleted ? null : m.avatar_url,
  }));
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-title font-semibold text-text">{t("waitingRoom.participants")}</h2>
      <AvatarStack people={people} max={7} />
      <ul className="flex flex-col">
        {members.map((member) => {
          const isYou = member.user_id === meId;
          return (
            <ParticipantRow
              key={member.user_id}
              member={member}
              isYou={isYou}
              onRemove={canRemove && !isYou && onRemove ? () => onRemove(member) : undefined}
            />
          );
        })}
      </ul>
    </section>
  );
}

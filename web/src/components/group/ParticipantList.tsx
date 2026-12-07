"use client";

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
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-4 text-caption text-text-2">{t("waitingRoom.participants")}</h2>
      <ul className="divide-y divide-separator overflow-hidden rounded-sheet bg-surface">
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

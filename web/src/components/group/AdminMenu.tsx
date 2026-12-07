"use client";

import { Settings } from "lucide-react";
import Link from "next/link";
import { t } from "@/lib/i18n";

/** Entry to the group settings, shown in the bar for the organiser. */
export function AdminMenu({ groupId }: { groupId: string }) {
  return (
    <Link
      href={`/groups/${groupId}/settings`}
      aria-label={t("waitingRoom.settings")}
      className="inline-flex size-11 items-center justify-center rounded-full text-accent focus-visible:outline-2 focus-visible:outline-accent"
    >
      <Settings aria-hidden className="size-6" />
    </Link>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { InviteReady } from "@/components/create/InviteReady";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { useGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

export default function InvitePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: group, error, refetch } = useGroup(id, { poll: true });

  // Only the organiser holds the link; anyone else, or an unknown group, goes to the group page.
  const notFound = error instanceof ApiError && Math.floor(error.status / 100) === 4;
  const leave = notFound || (group !== undefined && (!group.is_admin || !group.invite_code));
  useEffect(() => {
    if (leave) router.replace(`/groups/${id}`);
  }, [leave, router, id]);

  if (!group && error && !notFound) {
    return (
      <AppShell>
        <div role="alert" className="flex flex-col items-start gap-4 pt-16">
          <h1 className="font-voice text-large-title font-bold tracking-tight text-text">
            {t("waitingRoom.loadFailed")}
          </h1>
          <Button onClick={() => void refetch()}>{t("groups.retry")}</Button>
        </div>
      </AppShell>
    );
  }

  if (!group || !group.is_admin || !group.invite_code) {
    return (
      <AppShell>
        <div role="status" aria-label={t("waitingRoom.loading")} className="flex flex-col gap-4 pt-16">
          <div className="h-9 w-2/3 rounded-field bg-surface-2" />
          <div className="h-48 rounded-tile bg-surface-2" />
        </div>
      </AppShell>
    );
  }

  return <InviteReady group={{ ...group, invite_code: group.invite_code }} />;
}

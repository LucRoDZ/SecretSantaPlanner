"use client";

import { Link2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteGroupSheet } from "@/components/group/DeleteGroupSheet";
import { GroupForm } from "@/components/group/GroupForm";
import { RegenerateLinkSheet } from "@/components/group/RegenerateLinkSheet";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { RowLink } from "@/components/ui/RowLink";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { inviteUrl, useGroup, useUpdateGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

export default function GroupSettingsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const { data: group, error, refetch } = useGroup(id);
  const update = useUpdateGroup(id);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 4xx (not a member, unknown id): the group is "not found"; anything else may be retried.
  const notFound = error instanceof ApiError && Math.floor(error.status / 100) === 4;
  const notAdmin = group !== undefined && !group.is_admin;
  useEffect(() => {
    if (notAdmin) router.replace(`/groups/${id}`);
  }, [notAdmin, router, id]);

  if (!group && error) {
    return (
      <AppShell>
        <div role="alert" className="flex flex-col items-start gap-4 pt-16">
          <h1 className="font-voice text-large-title font-bold tracking-tight text-text">
            {notFound ? t("waitingRoom.notFoundTitle") : t("waitingRoom.loadFailed")}
          </h1>
          {notFound ? <p className="text-body text-text-2">{t("waitingRoom.notFoundBody")}</p> : null}
          {notFound ? (
            <Link href="/groups" className="text-body font-semibold text-accent">
              {t("waitingRoom.notFoundBack")}
            </Link>
          ) : (
            <Button onClick={() => void refetch()}>{t("groups.retry")}</Button>
          )}
        </div>
      </AppShell>
    );
  }

  if (!group || !group.is_admin) {
    return (
      <AppShell>
        <div role="status" aria-label={t("waitingRoom.loading")} className="flex flex-col gap-4 pt-16">
          <div className="h-9 w-2/3 rounded-field bg-surface-2" />
          <div className="h-48 rounded-sheet bg-surface-2" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <NavBar back={{ href: `/groups/${id}` }} />
      <div className="flex flex-col gap-8 pt-2">
        <PageTitle>{t("groupSettings.title")}</PageTitle>
        <GroupForm
          initial={{
            name: group.name,
            description: group.description,
            budget_min: group.budget_min,
            budget_max: group.budget_max,
            currency: group.currency,
            exchange_date: group.exchange_date,
            theme: group.theme,
          }}
          lockedFields={group.status === "drawn"}
          submitLabel={t("groupSettings.submit")}
          onSubmit={async (values) => {
            // After the draw only name and description may change (F15): sending the other
            // fields, even unchanged, gets 409 GROUP_LOCKED.
            await update.mutateAsync(
              group.status === "drawn"
                ? { name: values.name, description: values.description }
                : values,
            );
            toast({ title: t("groupSettings.saved") });
          }}
        />

        {group.invite_code ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-secondary text-text-2">{t("groupSettings.inviteSection")}</h2>
            <p className="break-all rounded-field bg-surface-2 px-4 py-3 text-body text-text">
              {inviteUrl(group.invite_code)}
            </p>
            <RowLink
              icon={Link2}
              title={t("groupSettings.regenerate")}
              onClick={() => setRegenerating(true)}
            />
          </section>
        ) : null}

        <section className="flex flex-col gap-3">
          <h2 className="text-secondary text-text-2">{t("groupSettings.dangerSection")}</h2>
          <RowLink icon={Trash2} title={t("groupSettings.delete")} onClick={() => setDeleting(true)} />
        </section>
      </div>

      <RegenerateLinkSheet
        groupId={id}
        open={regenerating}
        onOpenChange={setRegenerating}
        onRegenerated={() => toast({ title: t("groupSettings.regenerated") })}
      />
      <DeleteGroupSheet
        groupId={id}
        groupName={group.name}
        open={deleting}
        onOpenChange={setDeleting}
        onDeleted={() => router.push("/groups")}
      />
    </AppShell>
  );
}

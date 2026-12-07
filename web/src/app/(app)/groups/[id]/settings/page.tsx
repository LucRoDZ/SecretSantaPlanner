"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteGroupSheet } from "@/components/group/DeleteGroupSheet";
import { GroupForm } from "@/components/group/GroupForm";
import { RegenerateLinkSheet } from "@/components/group/RegenerateLinkSheet";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { NavBar } from "@/components/ui/NavBar";
import { useToast } from "@/components/ui/Toast";
import { inviteUrl, useGroup, useUpdateGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

export default function GroupSettingsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const { data: group } = useGroup(id);
  const update = useUpdateGroup(id);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const notAdmin = group !== undefined && !group.is_admin;
  useEffect(() => {
    if (notAdmin) router.replace(`/groups/${id}`);
  }, [notAdmin, router, id]);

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
    <AppShell theme={group.theme}>
      <NavBar title={t("groupSettings.title")} back={{ href: `/groups/${id}` }} voice />
      <div className="flex flex-col gap-8 pt-2">
        <GroupForm
          initial={{
            name: group.name,
            description: group.description,
            max_budget_euros: group.max_budget_euros,
            exchange_date: group.exchange_date,
            theme: group.theme,
          }}
          lockedFields={group.status === "drawn"}
          submitLabel={t("groupSettings.submit")}
          onSubmit={async (values) => {
            await update.mutateAsync(values);
            toast({ title: t("groupSettings.saved") });
          }}
        />

        {group.invite_code ? (
          <section className="flex flex-col gap-3 px-4">
            <h2 className="text-caption text-text-2">{t("groupSettings.inviteSection")}</h2>
            <p className="break-all rounded-field bg-surface px-4 py-3 text-body text-text">
              {inviteUrl(group.invite_code)}
            </p>
            <Button variant="secondary" onClick={() => setRegenerating(true)}>
              {t("groupSettings.regenerate")}
            </Button>
          </section>
        ) : null}

        <section className="flex flex-col gap-3 px-4">
          <h2 className="text-caption text-text-2">{t("groupSettings.dangerSection")}</h2>
          <Button variant="danger" onClick={() => setDeleting(true)}>
            {t("groupSettings.delete")}
          </Button>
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

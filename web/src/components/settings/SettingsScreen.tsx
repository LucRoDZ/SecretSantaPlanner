"use client";

import { KeyRound, LogOut, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { GroupedList, GroupedListRow } from "@/components/ui/GroupedList";
import { NavBar } from "@/components/ui/NavBar";
import { t } from "@/lib/i18n";
import { useLogout, useMe } from "@/lib/session";
import { ChangePasswordSheet } from "./ChangePasswordSheet";
import { DeleteAccountSheet } from "./DeleteAccountSheet";
import { ProfilePhoto } from "./ProfilePhoto";

export function SettingsScreen() {
  const { data: me } = useMe();
  const router = useRouter();
  const logout = useLogout();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!me) return null;

  return (
    <AppShell>
      <NavBar title={t("settings.title")} back={{ href: "/groups" }} />
      <div className="flex flex-col gap-6">
        <ProfilePhoto user={me} />
        <div className="flex flex-col gap-1">
          <GroupedList header={t("settings.accountSection")}>
            <GroupedListRow label={t("settings.pseudoRow")} detail={me.pseudo} />
            <GroupedListRow
              leading={<KeyRound aria-hidden className="size-5 text-text-2" />}
              label={t("settings.passwordRow")}
              onClick={() => setPasswordOpen(true)}
            />
            <GroupedListRow
              leading={<LogOut aria-hidden className="size-5 text-text-2" />}
              label={logout.isPending ? t("settings.loggingOut") : t("settings.logout")}
              onClick={() => {
                if (logout.isPending) return;
                logout.mutate(undefined, { onSettled: () => router.replace("/") });
              }}
            />
          </GroupedList>
          <p className="px-4 text-caption text-text-2">{t("settings.pseudoLocked")}</p>
        </div>
        <GroupedList header={t("settings.dangerSection")}>
          <GroupedListRow
            className="text-danger"
            leading={<Trash2 aria-hidden className="size-5" />}
            label={t("settings.deleteRow")}
            onClick={() => setDeleteOpen(true)}
          />
        </GroupedList>
        <Link
          href="/privacy"
          className="inline-flex min-h-11 items-center justify-center text-secondary text-text-2 underline"
        >
          {t("settings.privacyLink")}
        </Link>
      </div>
      <ChangePasswordSheet open={passwordOpen} onOpenChange={setPasswordOpen} />
      <DeleteAccountSheet open={deleteOpen} onOpenChange={setDeleteOpen} />
    </AppShell>
  );
}

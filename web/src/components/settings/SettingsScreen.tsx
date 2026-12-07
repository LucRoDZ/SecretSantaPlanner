"use client";

import { KeyRound, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { RowLink } from "@/components/ui/RowLink";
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
      <NavBar back={{ href: "/groups" }} />
      <PageTitle>{t("settings.title")}</PageTitle>
      <div className="mt-4 flex flex-col gap-3">
        <ProfilePhoto user={me} />
        <RowLink
          icon={KeyRound}
          title={t("settings.passwordRow")}
          onClick={() => setPasswordOpen(true)}
        />
        <RowLink icon={ShieldCheck} title={t("settings.privacyLink")} href="/privacy" />
        <p className="px-1 text-caption text-text-2">{t("settings.pseudoLocked")}</p>
      </div>
      <div className="mt-8 flex flex-col gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            if (logout.isPending) return;
            logout.mutate(undefined, { onSettled: () => router.replace("/") });
          }}
        >
          {logout.isPending ? t("settings.loggingOut") : t("settings.logout")}
        </Button>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="inline-flex min-h-12 items-center justify-center text-body font-semibold text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {t("settings.deleteRow")}
        </button>
      </div>
      <ChangePasswordSheet open={passwordOpen} onOpenChange={setPasswordOpen} />
      <DeleteAccountSheet open={deleteOpen} onOpenChange={setDeleteOpen} />
    </AppShell>
  );
}

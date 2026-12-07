"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ErrorScreen } from "@/components/errors/ErrorScreen";
import { AppShell } from "@/components/layout/AppShell";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { FactStrip } from "@/components/ui/FactStrip";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { ApiError } from "@/lib/api";
import { formatExchangeDate, useInvitePreview } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { formatBudget } from "@/lib/money";
import { authUrl } from "@/lib/next-param";
import { useMe } from "@/lib/session";
import { MAX_MEMBERS } from "@/lib/types";
import { JoinForm, type JoinOutcome } from "./JoinForm";

export function JoinScreen({ code }: { code: string }) {
  const preview = useInvitePreview(code);
  const me = useMe();
  const [outcome, setOutcome] = useState<JoinOutcome | null>(null);

  if (preview.isError) {
    const invalid = preview.error instanceof ApiError && preview.error.status === 404;
    if (invalid) {
      return (
        <ErrorScreen
          title={t("join.notFoundTitle")}
          body={t("join.notFoundBody")}
          action={
            <Link href="/" className={buttonClasses("primary")}>
              {t("errorPages.home")}
            </Link>
          }
        />
      );
    }
    return (
      <ErrorScreen
        title={t("join.networkTitle")}
        body={t("errors.network")}
        action={<Button onClick={() => void preview.refetch()}>{t("errorPages.retry")}</Button>}
      />
    );
  }

  if (!preview.data || me.isPending) {
    return (
      <AppShell>
        <p role="status" className="text-body text-text-2 pt-20">
          {t("join.loading")}
        </p>
      </AppShell>
    );
  }

  const group = preview.data;
  const user = me.data ?? null;
  const next = `/join/${code}`;
  const isMember = group.is_member || outcome === "member";
  const isDrawn = group.status === "drawn" || outcome === "drawn";
  const isFull = group.member_count >= MAX_MEMBERS || outcome === "full";
  const count =
    group.member_count === 1
      ? t("join.participantsOne")
      : t("join.participants", { count: group.member_count });

  let body: ReactNode;
  if (!user) {
    body = (
      <>
        <p className="text-body text-text-2">{t("join.visitorLead")}</p>
        <ActionBar>
          <Link href={authUrl("/register", next)} className={buttonClasses("primary")}>
            {t("join.createAccount")}
          </Link>
          <Link href={authUrl("/login", next)} className={buttonClasses("secondary")}>
            {t("join.logIn")}
          </Link>
        </ActionBar>
      </>
    );
  } else if (isMember) {
    body = (
      <>
        <p className="text-body text-text">{t("join.alreadyMember")}</p>
        {group.group_id ? (
          <ActionBar>
            <Link href={`/groups/${group.group_id}`} className={buttonClasses("primary")}>
              {t("join.openGroup")}
            </Link>
          </ActionBar>
        ) : null}
      </>
    );
  } else if (isDrawn) {
    body = <p className="text-body text-text">{t("join.drawn")}</p>;
  } else if (isFull) {
    body = <p className="text-body text-text">{t("join.full", { max: MAX_MEMBERS })}</p>;
  } else {
    body = <JoinForm
        code={code}
        defaultName={user.pseudo}
        onOutcome={(next) => {
          setOutcome(next);
          // ALREADY_MEMBER (joined in another tab): reload the preview to get group_id for the link.
          void preview.refetch();
        }}
      />;
  }

  return (
    <div className="min-h-dvh bg-bg pb-[calc(var(--action-bar-h,env(safe-area-inset-bottom))+24px)] text-text">
      <main className="mx-auto w-full max-w-[480px]">
        <div className="relative">
          <HeroPhoto height="short" />
          <NavBar overPhoto back={{ href: "/" }} />
        </div>
        <div className="flex flex-col gap-7 px-5 pt-5">
          <PageTitle sub={t("join.organisedBy", { name: group.admin_pseudo })}>{group.group_name}</PageTitle>
          <div className="flex flex-col gap-2">
            <FactStrip
              facts={[
                {
                  label: t("join.exchangeLabel"),
                  value: group.exchange_date ? formatExchangeDate(group.exchange_date) : t("join.noDate"),
                },
                { label: t("join.budgetLabel"), value: formatBudget(group) ?? t("group.noBudget") },
              ]}
            />
            <p className="text-secondary text-text-2">{count}</p>
          </div>
          {body}
        </div>
      </main>
    </div>
  );
}

"use client";

import { Copy, Gift, QrCode as QrIcon, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button, buttonClasses } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { RowLink } from "@/components/ui/RowLink";
import { Sheet } from "@/components/ui/Sheet";
import { Tile } from "@/components/ui/Tile";
import { useToast } from "@/components/ui/Toast";
import { inviteUrl } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { formatBudget } from "@/lib/money";
import type { GroupDetail } from "@/lib/types";
import { formatTileDate } from "./budget";
import { QrCode } from "./QrCode";

export interface InviteReadyProps {
  group: Pick<
    GroupDetail,
    "id" | "name" | "exchange_date" | "budget_min" | "budget_max" | "currency" | "members"
  > & { invite_code: string };
}

/** Third step of the creation: the link is ready, share it. */
export function InviteReady({ group }: InviteReadyProps) {
  const { toast } = useToast();
  const [qrOpen, setQrOpen] = useState(false);
  // Detected after mount: the server render has no navigator.
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  const url = inviteUrl(group.invite_code);
  const budget = formatBudget(group);
  const joined = group.members.filter((m) => !m.is_deleted).length;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: t("invite.copied") });
    } catch {
      toast({ title: t("invite.copyFailed", { url }), tone: "error" });
    }
  }

  async function share() {
    if (canShare) {
      try {
        await navigator.share({ title: t("invite.shareTitle", { name: group.name }), url });
      } catch {
        // The share sheet was closed: nothing to report.
      }
      return;
    }
    await copy();
  }

  return (
    <AppShell>
      <div className="relative -mx-4">
        <HeroPhoto height="tall" />
        <NavBar overPhoto back={{ href: `/groups/${group.id}` }} />
      </div>
      <div className="flex flex-col items-center gap-6">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-tile bg-accent-soft text-accent"
        >
          <Gift className="size-8" />
        </span>
        <PageTitle className="text-center" sub={t("invite.sub")}>
          {t("invite.title")}
        </PageTitle>
        <div className="grid w-full grid-cols-2 gap-3">
          <Tile
            label={t("invite.dateTile")}
            value={group.exchange_date ? formatTileDate(group.exchange_date) : t("invite.dateNone")}
          />
          <Tile label={t("invite.budgetTile")} value={budget ?? t("invite.budgetNone")} />
          <Tile label={t("invite.joinedTile")} value={joined} className="col-span-2" />
        </div>
        <section className="flex w-full flex-col gap-3">
          <h2 className="text-secondary text-text-2">{t("invite.otherWays")}</h2>
          <RowLink
            icon={QrIcon}
            title={t("invite.qrTitle")}
            subtitle={t("invite.qrSub")}
            onClick={() => setQrOpen(true)}
          />
        </section>
      </div>

      <ActionBar>
        <div className="flex gap-3">
          <Button onClick={() => void share()}>
            <Share2 aria-hidden className="size-5" />
            {t("invite.share")}
          </Button>
          <IconButton label={t("invite.copy")} onClick={() => void copy()}>
            <Copy aria-hidden className="size-6" />
          </IconButton>
        </div>
        <Link href={`/groups/${group.id}`} className={buttonClasses("ghost")}>
          {t("invite.seeGroup")}
        </Link>
      </ActionBar>

      <Sheet
        open={qrOpen}
        onOpenChange={setQrOpen}
        title={t("invite.qrSheetTitle")}
        description={t("invite.qrSheetBody")}
      >
        <QrCode value={url} label={t("invite.qrAlt")} className="mx-auto size-64 rounded-tile" />
      </Sheet>
    </AppShell>
  );
}

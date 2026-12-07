"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { NavBar } from "@/components/ui/NavBar";
import { ApiError } from "@/lib/api";
import { formatExchangeDate, useGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { useMe } from "@/lib/session";
import type { Member } from "@/lib/types";
import { AdminMenu } from "./AdminMenu";
import { CancelDrawSheet } from "./CancelDrawSheet";
import { DrawCancelledBanner } from "./DrawCancelledBanner";
import { DrawStatus } from "./DrawStatus";
import { InviteShare } from "./InviteShare";
import { LeaveGroupSheet } from "./LeaveGroupSheet";
import { OpenProgress } from "./OpenProgress";
import { ParticipantList } from "./ParticipantList";
import { RemoveMemberSheet } from "./RemoveMemberSheet";
import { StartDrawButton } from "./StartDrawButton";
import { WishlistCard } from "./WishlistCard";

function Skeleton() {
  return (
    <AppShell>
      <div role="status" aria-label={t("waitingRoom.loading")} className="flex flex-col gap-4 pt-16">
        <div className="h-9 w-2/3 rounded-field bg-surface-2" />
        <div className="h-24 rounded-sheet bg-surface-2" />
        <div className="h-48 rounded-sheet bg-surface-2" />
      </div>
    </AppShell>
  );
}

export function WaitingRoom({ groupId }: { groupId: string }) {
  const { data: group, error, refetch, isFetching } = useGroup(groupId, { poll: true });
  const { data: me } = useMe();
  const router = useRouter();
  const [removing, setRemoving] = useState<Member | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const reduce = useReducedMotion();
  const lastStatus = useRef<string | undefined>(undefined);
  const [switching, setSwitching] = useState(false);

  // F21: when this screen sees the group go from open to drawn (polling, or the organiser's own
  // launch), everyone who has not opened their gift is sent to the gift scene. Opening the page
  // on an already drawn group does not redirect: Back from the gift scene must not loop.
  const status = group?.status;
  const hasOpened = group?.has_opened;
  useEffect(() => {
    if (status === undefined) return;
    if (lastStatus.current === "open" && status === "drawn" && !hasOpened) {
      setSwitching(true);
      router.push(`/groups/${groupId}/reveal`);
    }
    if (status === "open") setSwitching(false);
    lastStatus.current = status;
  }, [status, hasOpened, router, groupId]);

  if (error && !group) {
    const gone = error instanceof ApiError && error.status === 404;
    return (
      <AppShell>
        <div role="alert" className="flex flex-col items-start gap-3 pt-24">
          <h1 className="font-voice text-large-title text-text">
            {gone ? t("waitingRoom.notFoundTitle") : t("waitingRoom.loadFailed")}
          </h1>
          {gone ? <p className="text-body text-text-2">{t("waitingRoom.notFoundBody")}</p> : null}
          {gone ? null : (
            <Button loading={isFetching} onClick={() => void refetch()}>
              {t("groups.retry")}
            </Button>
          )}
          <Link href="/groups" className="inline-flex min-h-11 items-center text-body text-accent underline">
            {t("waitingRoom.notFoundBack")}
          </Link>
        </div>
      </AppShell>
    );
  }
  if (!group) return <Skeleton />;

  const open = group.status === "open";
  const drawn = group.status === "drawn";
  const info = [
    group.max_budget_euros !== null
      ? t("group.budget", { amount: group.max_budget_euros })
      : t("group.noBudget"),
    group.exchange_date
      ? t("waitingRoom.exchangeOn", { date: formatExchangeDate(group.exchange_date) })
      : t("waitingRoom.noDate"),
  ].join(" · ");

  return (
    <AppShell theme={group.theme}>
      <NavBar
        title={group.name}
        back={{ href: "/groups" }}
        trailing={group.is_admin ? <AdminMenu groupId={group.id} /> : undefined}
        voice
      />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-2 px-4">
          <Badge variant={open ? "open" : "drawn"}>
            {open ? t("waitingRoom.statusOpen") : t("waitingRoom.statusDrawn")}
          </Badge>
          <p className="text-body text-text-2">{info}</p>
          {group.description ? (
            <p className="whitespace-pre-wrap text-body text-text">{group.description}</p>
          ) : null}
        </div>

        {open && group.draw_cancelled_at ? (
          <DrawCancelledBanner groupId={group.id} cancelledAt={group.draw_cancelled_at} />
        ) : null}

        {drawn ? (
          <>
            <DrawStatus groupId={group.id} opened={group.has_opened} />
            {group.is_admin && group.opened_count !== null ? (
              <OpenProgress
                opened={group.opened_count}
                total={group.members.filter((m) => !m.is_deleted).length}
              />
            ) : null}
          </>
        ) : null}

        {open && group.is_admin ? (
          <StartDrawButton groupId={group.id} memberCount={group.members.length} />
        ) : null}

        {open && group.members.length === 1 ? (
          <div className="flex flex-col items-start gap-1 px-4">
            <p className="font-voice text-title text-text">{t("waitingRoom.aloneTitle")}</p>
            <p className="text-body text-text-2">{t("waitingRoom.aloneBody")}</p>
          </div>
        ) : null}

        {group.invite_code ? <InviteShare code={group.invite_code} groupName={group.name} /> : null}

        <ParticipantList
          members={group.members}
          meId={me?.id}
          canRemove={group.is_admin && open}
          onRemove={setRemoving}
        />

        <WishlistCard groupId={group.id} wishlist={group.my_wishlist} />

        {!group.is_admin && open ? (
          <Button variant="ghost" onClick={() => setLeaving(true)}>
            {t("waitingRoom.leave")}
          </Button>
        ) : null}

        {group.is_admin && drawn ? (
          <div className="px-4">
            <Button variant="ghost" onClick={() => setCancelling(true)}>
              {t("draw.cancel")}
            </Button>
          </div>
        ) : null}
      </div>
      <CancelDrawSheet groupId={group.id} open={cancelling} onOpenChange={setCancelling} />
      <AnimatePresence>
        {switching ? (
          <motion.div
            key="reveal-veil"
            role="status"
            className="fixed inset-0 z-40 flex items-center justify-center bg-bg/80"
            initial={{ opacity: 0, y: reduce ? 0 : "100%" }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 300, damping: 30 }}
          >
            <p className="font-voice text-title text-text">{t("draw.transition")}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <RemoveMemberSheet
        groupId={group.id}
        member={removing}
        onOpenChange={(next) => {
          if (!next) setRemoving(null);
        }}
      />
      {me ? (
        <LeaveGroupSheet
          groupId={group.id}
          groupName={group.name}
          meId={me.id}
          open={leaving}
          onOpenChange={setLeaving}
          onLeft={() => router.push("/groups")}
        />
      ) : null}
    </AppShell>
  );
}

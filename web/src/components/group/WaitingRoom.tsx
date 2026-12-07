"use client";

import { Gift, Settings, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { IconButton } from "@/components/ui/IconButton";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { FactStrip } from "@/components/ui/FactStrip";
import { RowLink } from "@/components/ui/RowLink";
import { ApiError } from "@/lib/api";
import { formatExchangeDate, useGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { formatBudget } from "@/lib/money";
import { useMe } from "@/lib/session";
import { MIN_DRAW_MEMBERS, type Member } from "@/lib/types";
import { CancelDrawSheet } from "./CancelDrawSheet";
import { DrawCancelledBanner } from "./DrawCancelledBanner";
import { DrawStatus } from "./DrawStatus";
import { LeaveGroupSheet } from "./LeaveGroupSheet";
import { OpenProgress } from "./OpenProgress";
import { ParticipantList } from "./ParticipantList";
import { RemoveMemberSheet } from "./RemoveMemberSheet";
import { StartDrawButton } from "./StartDrawButton";
import { countdownLabel } from "./WaitingRoomCountdown";
import { WishlistCard } from "./WishlistCard";

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <div className="mx-auto w-full max-w-[480px] pb-[calc(var(--action-bar-h,env(safe-area-inset-bottom))+24px)]">{children}</div>
    </div>
  );
}

function Skeleton() {
  return (
    <Page>
      <div role="status" aria-label={t("waitingRoom.loading")} className="flex flex-col gap-4">
        <div className="h-[320px] bg-surface-2" />
        <div className="mx-4 h-9 w-2/3 rounded-field bg-surface-2" />
        <div className="mx-4 h-24 rounded-tile bg-surface-2" />
      </div>
    </Page>
  );
}

const roundAction =
  "inline-flex size-11 items-center justify-center rounded-full bg-white text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function WaitingRoom({ groupId }: { groupId: string }) {
  const { data: group, error, refetch, isFetching } = useGroup(groupId, { poll: true });
  const { data: me } = useMe();
  const router = useRouter();
  const [removing, setRemoving] = useState<Member | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [editingWishlist, setEditingWishlist] = useState(false);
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
      <Page>
        <NavBar back={{ href: "/groups" }} />
        <div role="alert" className="flex flex-col items-start gap-4 px-5 pt-8">
          <PageTitle>{gone ? t("waitingRoom.notFoundTitle") : t("waitingRoom.loadFailed")}</PageTitle>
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
      </Page>
    );
  }
  if (!group) return <Skeleton />;

  const open = group.status === "open";
  const drawn = group.status === "drawn";
  const count = group.members.length;
  const needed = Math.max(0, MIN_DRAW_MEMBERS - count);
  const budget = formatBudget(group);
  const wishlistLine = group.my_wishlist?.split("\n")[0]?.slice(0, 80);
  const admin = group.is_admin;
  const countdown = countdownLabel(group.exchange_date);
  const inviteHref = `/groups/${group.id}/invite`;

  return (
    <Page>
      <div className="relative">
        <HeroPhoto height="tall">
          {countdown ? (
            <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-secondary font-semibold text-text">
              {countdown}
            </span>
          ) : null}
        </HeroPhoto>
        <NavBar
          overPhoto
          back={{ href: "/groups" }}
          actions={
            admin ? (
              <div className="flex items-center gap-2">
                {open ? (
                  <IconButton
                    label={t("waitingRoom.share")}
                    className="size-11 bg-white"
                    onClick={() => router.push(inviteHref)}
                  >
                    <Share2 aria-hidden className="size-5" />
                  </IconButton>
                ) : null}
                <Link href={`/groups/${group.id}/settings`} aria-label={t("waitingRoom.settings")} className={roundAction}>
                  <Settings aria-hidden className="size-5" />
                </Link>
              </div>
            ) : undefined
          }
        />
      </div>

      <div className="flex flex-col gap-7 px-5 pt-5">
        <PageTitle sub={group.description ?? undefined}>{group.name}</PageTitle>

        {open && group.draw_cancelled_at ? (
          <DrawCancelledBanner groupId={group.id} cancelledAt={group.draw_cancelled_at} />
        ) : null}

        <section aria-label={t("waitingRoom.statusLabel")} className="flex flex-col gap-2">
          <p className="flex items-baseline gap-3">
            <span className="font-voice text-display font-bold leading-none tracking-tight">{count}</span>
            <span className="font-voice text-title font-semibold text-text-2">{t("waitingRoom.joined")}</span>
          </p>
          <p className="text-body font-semibold text-text">
            {drawn
              ? t("waitingRoom.statusDrawn")
              : needed > 0
                ? t("waitingRoom.moreNeeded", { count: needed })
                : t("waitingRoom.readyToDraw")}
          </p>
          {drawn && admin && group.opened_count !== null ? (
            <OpenProgress opened={group.opened_count} total={group.members.filter((m) => !m.is_deleted).length} />
          ) : null}
        </section>

        {open && count === 1 ? (
          <div className="flex flex-col items-start gap-1">
            <p className="text-body font-semibold text-text">{t("waitingRoom.aloneTitle")}</p>
            <p className="text-body text-text-2">{t("waitingRoom.aloneBody")}</p>
          </div>
        ) : null}

        <FactStrip
          facts={[
            {
              label: t("waitingRoom.exchangeLabel"),
              value: group.exchange_date ? formatExchangeDate(group.exchange_date) : t("waitingRoom.noDate"),
            },
            { label: t("waitingRoom.budgetLabel"), value: budget ?? t("group.noBudget") },
          ]}
        />

        {drawn ? (
          <DrawStatus groupId={group.id} opened={group.has_opened}>
            {admin ? (
              <Button variant="ghost" className="text-danger" onClick={() => setCancelling(true)}>
                {t("draw.cancel")}
              </Button>
            ) : null}
          </DrawStatus>
        ) : null}

        <RowLink
          icon={Gift}
          title={t("waitingRoom.wishlistLabel")}
          subtitle={wishlistLine || t("waitingRoom.wishlistRowEmpty")}
          onClick={() => setEditingWishlist(true)}
        />

        <ParticipantList
          members={group.members}
          meId={me?.id}
          canRemove={admin && open}
          onRemove={setRemoving}
        />
      </div>

      {open && admin ? (
        <StartDrawButton groupId={group.id} memberCount={count}>
          <Link href={inviteHref} className={buttonClasses("ghost")}>
            {t("waitingRoom.shareAgain")}
          </Link>
        </StartDrawButton>
      ) : null}
      {open && !admin ? (
        <ActionBar>
          <Button variant="ghost" onClick={() => setLeaving(true)}>
            {t("waitingRoom.leave")}
          </Button>
        </ActionBar>
      ) : null}
      <WishlistCard
        groupId={group.id}
        wishlist={group.my_wishlist}
        open={editingWishlist}
        onOpenChange={setEditingWishlist}
      />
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
            <p className="text-title font-semibold text-text">{t("draw.transition")}</p>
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
    </Page>
  );
}

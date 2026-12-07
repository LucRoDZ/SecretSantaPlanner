"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DrawCard } from "@/components/reveal/DrawCard";
import { GiftOpening } from "@/components/reveal/GiftOpening";
import { GiftScene } from "@/components/reveal/GiftScene";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { useReveal } from "@/lib/draw";
import { useGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

type Phase = "scene" | "opening";

export default function RevealPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  // Polled: a cancellation (RG15) while the gift scene is open sends the member back.
  const { data: group, error: groupError, refetch } = useGroup(id, { poll: true });
  const reveal = useReveal(id);
  const { mutate } = reveal;
  const [phase, setPhase] = useState<Phase>("scene");
  // Whether the gift was already opened when the page first loaded; later refetches must not flip the flow.
  const [alreadyOpened, setAlreadyOpened] = useState<boolean | null>(null);
  const [animationDone, setAnimationDone] = useState(false);
  const started = useRef(false);

  const groupStatus = group?.status;
  const groupHasOpened = group?.has_opened;

  useEffect(() => {
    if (groupStatus === "open") router.replace(`/groups/${id}`);
  }, [groupStatus, id, router]);

  useEffect(() => {
    if (groupStatus !== "drawn" || groupHasOpened === undefined) return;
    setAlreadyOpened((prev) => prev ?? groupHasOpened);
  }, [groupStatus, groupHasOpened]);

  useEffect(() => {
    if (alreadyOpened !== true || started.current) return;
    started.current = true;
    mutate();
  }, [alreadyOpened, mutate]);

  const retry = () => {
    started.current = true;
    mutate();
  };

  const goBack = () => router.push(`/groups/${id}`);

  if (groupError && !group) {
    // RG20: a non-member (or removed member) gets 404; retrying cannot help.
    const gone = groupError instanceof ApiError && groupError.status === 404;
    return (
      <AppShell className="flex flex-col items-start gap-4 pt-16">
        <p role="alert" className="text-body text-text">
          {gone ? t("waitingRoom.notFoundTitle") : t("waitingRoom.loadFailed")}
        </p>
        {gone ? (
          <Link href="/groups" className="inline-flex min-h-11 items-center text-body text-accent underline">
            {t("waitingRoom.notFoundBack")}
          </Link>
        ) : (
          <Button onClick={() => void refetch()}>{t("reveal.retry")}</Button>
        )}
      </AppShell>
    );
  }

  if (!group || group.status !== "drawn" || alreadyOpened === null) {
    return (
      <AppShell className="pt-16">
        <p role="status" className="text-body text-text-2">
          {t("reveal.loading")}
        </p>
      </AppShell>
    );
  }

  if (reveal.isError) {
    const cancelled = reveal.error instanceof ApiError && reveal.error.code === "GROUP_NOT_DRAWN";
    if (cancelled) {
      return (
        <AppShell theme={group.theme} className="flex flex-col items-start gap-4 pt-16">
          <p role="alert" className="text-body text-text">
            {t("reveal.cancelled")}
          </p>
          <Button
            onClick={() => {
              void refetch();
              goBack();
            }}
          >
            {t("group.back")}
          </Button>
        </AppShell>
      );
    }
    return (
      <AppShell theme={group.theme} className="flex flex-col items-start gap-4 pt-16">
        <p role="alert" className="text-body text-text">
          {t("reveal.error")}
        </p>
        <Button onClick={retry}>{t("reveal.retry")}</Button>
      </AppShell>
    );
  }

  const showCard = reveal.data && (alreadyOpened || (phase === "opening" && animationDone));
  if (showCard && reveal.data) {
    return (
      <AppShell theme={group.theme}>
        <DrawCard reveal={reveal.data} onDone={goBack} />
      </AppShell>
    );
  }

  if (alreadyOpened) {
    return (
      <AppShell className="pt-16">
        <p role="status" className="text-body text-text-2">
          {t("reveal.loading")}
        </p>
      </AppShell>
    );
  }

  if (phase === "opening") {
    return <GiftOpening theme={group.theme} onDone={() => setAnimationDone(true)} />;
  }

  return (
    <>
      <GiftScene
      theme={group.theme}
      onOpen={() => {
        if (started.current) return;
        started.current = true;
        setPhase("opening");
        mutate();
      }}
      />
      {/* Opening can wait (P5 of the spec: "close and come back later"): a way back to the group without seeing the draw. */}
      <Link
        href={`/groups/${id}`}
        className="fixed left-4 top-[calc(env(safe-area-inset-top)+16px)] z-50 inline-flex min-h-11 items-center rounded-full bg-surface-2 px-4 text-secondary font-semibold text-text focus-visible:outline-2 focus-visible:outline-accent"
      >
        {t("reveal.close")}
      </Link>
    </>
  );
}

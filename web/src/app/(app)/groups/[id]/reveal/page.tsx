"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DrawCard } from "@/components/reveal/DrawCard";
import { GiftOpening } from "@/components/reveal/GiftOpening";
import { GiftScene } from "@/components/reveal/GiftScene";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { useReveal } from "@/lib/draw";
import { useGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

type Phase = "scene" | "opening";

export default function RevealPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: group, error: groupError } = useGroup(id);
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
    return (
      <AppShell className="pt-16">
        <p role="alert" className="text-body text-text">
          {t("errors.generic")}
        </p>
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
    <GiftScene
      theme={group.theme}
      onOpen={() => {
        if (started.current) return;
        started.current = true;
        setPhase("opening");
        mutate();
      }}
    />
  );
}

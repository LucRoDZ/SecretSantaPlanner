"use client";

import { Button } from "@/components/ui/Button";
import { useGroups } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { EmptyGroups } from "./EmptyGroups";
import { GroupCard } from "./GroupCard";

export function GroupList() {
  const { data, isPending, isError, refetch, isFetching } = useGroups();

  if (isPending) {
    return (
      <div role="status" aria-label={t("groups.loadingList")} className="flex flex-col gap-3 pt-2">
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden className="h-28 rounded-sheet bg-surface-2" />
        ))}
      </div>
    );
  }
  if (isError || !data) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 pt-4">
        <p className="text-text">{t("groups.loadError")}</p>
        <Button variant="secondary" loading={isFetching} onClick={() => void refetch()}>
          {t("groups.retry")}
        </Button>
      </div>
    );
  }
  if (data.length === 0) return <EmptyGroups />;
  return (
    <ul className="flex flex-col gap-3 pt-2">
      {data.map((group) => (
        <li key={group.id}>
          <GroupCard group={group} />
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { Badge } from "@/components/ui/Badge";
import { formatExchangeDate } from "@/lib/groups";
import { t } from "@/lib/i18n";
import type { GroupSummary } from "@/lib/types";

export function GroupCard({ group }: { group: GroupSummary }) {
  const budget =
    group.max_budget_euros === null
      ? t("group.noBudget")
      : t("group.budget", { amount: group.max_budget_euros });
  return (
    <Link
      href={`/groups/${group.id}`}
      aria-label={t("groups.openGroup", { name: group.name })}
      className="flex min-h-11 flex-col gap-3 rounded-sheet bg-surface p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0 break-words text-body font-semibold text-text">{group.name}</span>
        <Badge variant={group.status}>{t(`group.status.${group.status}`)}</Badge>
      </div>
      <AvatarStack
        people={group.member_preview_avatars.map((m) => ({
          name: m.display_name,
          src: m.avatar_url,
        }))}
      />
      <p className="text-secondary text-text-2">
        {budget}
        {group.exchange_date ? ` · ${formatExchangeDate(group.exchange_date)}` : null}
      </p>
    </Link>
  );
}

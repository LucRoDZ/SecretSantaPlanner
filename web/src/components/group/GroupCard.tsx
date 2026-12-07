import Link from "next/link";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { Badge } from "@/components/ui/Badge";
import { formatExchangeDate } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { formatBudget } from "@/lib/money";
import type { GroupSummary } from "@/lib/types";

export function GroupCard({ group }: { group: GroupSummary }) {
  const budget = formatBudget(group) ?? t("group.noBudget");
  return (
    <Link
      href={`/groups/${group.id}`}
      aria-label={t("groups.openGroup", { name: group.name })}
      className="flex min-h-11 flex-col gap-3 rounded-tile bg-surface-2 p-4 transition-colors active:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0 break-words text-title font-semibold text-text">{group.name}</span>
        <Badge variant={group.status} className="shrink-0 bg-white">
          {t(`group.status.${group.status}`)}
        </Badge>
      </div>
      <p className="text-secondary text-text-2">
        {budget}
        {group.exchange_date ? ` · ${formatExchangeDate(group.exchange_date)}` : null}
      </p>
      <AvatarStack
        people={group.member_preview_avatars.map((m) => ({
          name: m.display_name,
          src: m.avatar_url,
        }))}
      />
    </Link>
  );
}

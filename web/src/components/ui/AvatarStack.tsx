import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { Avatar } from "./Avatar";

export interface AvatarStackProps {
  people: { name: string; src?: string | null }[];
  max?: number;
  className?: string;
}

export function AvatarStack({ people, max = 5, className }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div className={cn("flex items-center", className)}>
      {shown.map((p, i) => (
        <Avatar
          key={`${p.name}-${i}`}
          name={p.name}
          src={p.src}
          size="S"
          className={i > 0 ? "-ml-2" : undefined}
        />
      ))}
      {extra > 0 ? (
        <span
          role="img"
          aria-label={t("ui.avatarStackMore", { count: extra })}
          className="-ml-2 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-surface-2 px-2 text-caption font-semibold text-text-2 ring-2 ring-surface"
        >
          <span aria-hidden>+{extra}</span>
        </span>
      ) : null}
    </div>
  );
}

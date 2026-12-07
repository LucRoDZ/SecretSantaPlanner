import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface GroupedListProps {
  header?: string;
  children: ReactNode;
  className?: string;
}

export function GroupedList({ header, children, className }: GroupedListProps) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      {header ? <h2 className="px-4 text-caption text-text-2">{header}</h2> : null}
      <ul className="divide-y divide-separator overflow-hidden rounded-sheet bg-surface">
        {children}
      </ul>
    </section>
  );
}

export interface GroupedListRowProps {
  leading?: ReactNode;
  label: string;
  detail?: string;
  trailing?: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}

const rowClasses =
  "flex min-h-11 w-full items-center gap-3 px-4 py-2 text-left text-body text-text " +
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent";

export function GroupedListRow({
  leading,
  label,
  detail,
  trailing,
  href,
  onClick,
  className,
}: GroupedListRowProps) {
  const interactive = href !== undefined || onClick !== undefined;
  const content = (
    <>
      {leading ? <span className="shrink-0">{leading}</span> : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {detail ? <span className="shrink-0 text-text-2">{detail}</span> : null}
      {trailing}
      {interactive ? <ChevronRight aria-hidden className="size-4 shrink-0 text-text-2" /> : null}
    </>
  );
  const classes = cn(rowClasses, interactive && "active:bg-surface-2", className);

  return (
    <li>
      {href !== undefined ? (
        <Link href={href} className={classes}>
          {content}
        </Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={classes}>
          {content}
        </button>
      ) : (
        <div className={classes}>{content}</div>
      )}
    </li>
  );
}

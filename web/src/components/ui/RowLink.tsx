import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export interface RowLinkProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  href?: string;
  onClick?: () => void;
  tone?: "accent" | "success";
  className?: string;
}

/** Full-width grey row: icon square, title, subtitle, chevron. */
export function RowLink({
  icon: Icon,
  title,
  subtitle,
  href,
  onClick,
  tone = "accent",
  className,
}: RowLinkProps) {
  const classes = cn(
    "flex w-full items-center gap-3 rounded-tile bg-surface-2 p-3 text-left transition-colors active:bg-surface-3",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    className,
  );
  const content = (
    <>
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-field",
          tone === "success" ? "bg-success-soft text-success" : "bg-accent-soft text-accent",
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-text">{title}</span>
        {subtitle ? <span className="block text-secondary text-text-2">{subtitle}</span> : null}
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-text-2" />
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}

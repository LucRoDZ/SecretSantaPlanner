import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "open" | "drawn";

// The gift tag in miniature: left corners cut, eyelet before the label.
const MINI_TAG = "polygon(8px 0, 100% 0, 100% 100%, 8px 100%, 0 50%)";

const variants: Record<BadgeVariant, string> = {
  open: "bg-surface-2 text-text-2",
  drawn: "bg-accent text-on-accent",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = "open", className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 text-caption font-semibold",
        variant === "drawn" ? "pl-2" : "rounded-full",
        variants[variant],
        className,
      )}
      style={variant === "drawn" ? { clipPath: MINI_TAG } : undefined}
      {...rest}
    >
      {variant === "drawn" ? (
        <span aria-hidden className="size-1.5 rounded-full bg-on-accent opacity-80" />
      ) : null}
      {children}
    </span>
  );
}

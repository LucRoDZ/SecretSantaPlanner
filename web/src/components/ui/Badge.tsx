import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "open" | "drawn";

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
        "inline-flex items-center rounded-full px-3 py-1 text-caption font-semibold",
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

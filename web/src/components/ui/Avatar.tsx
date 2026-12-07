"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

export type AvatarSize = "S" | "M" | "L";

const sizes: Record<AvatarSize, string> = {
  S: "size-8 text-caption",
  M: "size-11 text-body",
  L: "size-24 text-large-title",
};

/** First visible letter of a name, upper-cased (digits and accents included). */
export function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toLocaleUpperCase() : "?";
}

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ name, src, size = "M", className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const base = cn(
    "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-surface",
    sizes[size],
    className,
  );

  if (src && failedSrc !== src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={t("ui.avatarAlt", { name })}
        onError={() => setFailedSrc(src)}
        className={cn(base, "object-cover")}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={t("ui.avatarAlt", { name })}
      className={cn(base, "bg-accent-soft font-semibold text-accent")}
    >
      <span aria-hidden>{initialOf(name)}</span>
    </span>
  );
}

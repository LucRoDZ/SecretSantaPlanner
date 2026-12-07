"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

export interface NavBarProps {
  back?: { href: string } | { onClick: () => void };
  /** Optional title, centered in the bar. The page heading is a PageTitle. */
  title?: string;
  actions?: ReactNode;
  /** @deprecated Old name of `actions`. */
  trailing?: ReactNode;
  /** @deprecated No effect: titles share one font. */
  voice?: boolean;
  /** Transparent bar laid over a HeroPhoto; the chevron sits in a white disc. */
  overPhoto?: boolean;
  className?: string;
}

const backClasses =
  "inline-flex size-10 items-center justify-center rounded-full text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function NavBar({ back, title, actions, trailing, overPhoto = false, className }: NavBarProps) {
  const right = actions ?? trailing;
  const chevron = <ChevronLeft aria-hidden className="size-6" />;
  return (
    <header
      className={cn(
        "z-30 pt-[env(safe-area-inset-top)]",
        overPhoto ? "absolute inset-x-0 top-0" : "relative bg-bg",
        className,
      )}
    >
      <div className="relative mx-auto flex h-14 max-w-[480px] items-center justify-between px-4">
        <div className="flex min-w-10 items-center">
          {back && "href" in back ? (
            <Link
              href={back.href}
              aria-label={t("ui.back")}
              className={cn(backClasses, overPhoto && "bg-white")}
            >
              {chevron}
            </Link>
          ) : back ? (
            <button
              type="button"
              onClick={back.onClick}
              aria-label={t("ui.back")}
              className={cn(backClasses, overPhoto && "bg-white")}
            >
              {chevron}
            </button>
          ) : null}
        </div>
        {title ? (
          <span className="pointer-events-none absolute inset-x-16 truncate text-center text-body font-semibold text-text">
            {title}
          </span>
        ) : null}
        <div className="flex min-w-10 items-center justify-end">{right}</div>
      </div>
    </header>
  );
}

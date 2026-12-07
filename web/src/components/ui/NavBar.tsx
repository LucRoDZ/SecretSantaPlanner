"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

export interface NavBarProps {
  title: string;
  back?: { href: string };
  trailing?: ReactNode;
  /** Sets the large title in the voice font. */
  voice?: boolean;
  className?: string;
}

export function NavBar({ title, back, trailing, voice = false, className }: NavBarProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    // The bar is 44 px plus the top safe area (notch): measure it rather than assume 44.
    const barHeight = header.current?.offsetHeight ?? 44;
    const observer = new IntersectionObserver(
      ([entry]) => setCollapsed(!entry.isIntersecting),
      { rootMargin: `-${barHeight}px 0px 0px 0px` },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        ref={header}
        data-collapsed={collapsed}
        className={cn(
          "fixed inset-x-0 top-0 z-30 bg-bg/80 backdrop-blur-xl pt-[env(safe-area-inset-top)]",
          collapsed && "border-b border-separator",
          className,
        )}
      >
        <div className="relative mx-auto flex h-11 max-w-[480px] items-center justify-between px-2">
          <div className="flex min-w-11 items-center">
            {back ? (
              <Link
                href={back.href}
                aria-label={t("ui.back")}
                className="inline-flex size-11 items-center justify-center rounded-full text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ChevronLeft aria-hidden className="size-6" />
              </Link>
            ) : null}
          </div>
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-14 truncate text-center text-body font-semibold text-text transition-opacity motion-reduce:transition-none",
              collapsed ? "opacity-100" : "opacity-0",
              voice && "font-voice",
            )}
          >
            {title}
          </span>
          <div className="flex min-w-11 items-center justify-end">{trailing}</div>
        </div>
      </header>
      <div className="pt-[calc(env(safe-area-inset-top)+44px)]">
        <div ref={sentinel} aria-hidden className="h-px" />
        <h1
          className={cn(
            "px-4 pb-2 pt-2 text-large-title font-semibold text-text",
            voice && "font-voice",
          )}
        >
          {title}
        </h1>
      </div>
    </>
  );
}

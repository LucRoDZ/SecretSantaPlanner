"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ActionBarProps {
  /** One or two actions, stacked. */
  children: ReactNode;
  className?: string;
}

/** Page shells pad their bottom by this variable, so the last row of content can scroll clear of the bar. */
const HEIGHT_VAR = "--action-bar-h";

export function ActionBar({ children, className }: ActionBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const sync = () => root.style.setProperty(HEIGHT_VAR, `${el.offsetHeight}px`);
    sync();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      root.style.removeProperty(HEIGHT_VAR);
    };
  }, []);
  return (
    <div ref={ref} className={cn("fixed inset-x-0 bottom-0 z-30 bg-bg", className)}>
      <div className="mx-auto flex max-w-[480px] flex-col gap-2 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3">
        {children}
      </div>
    </div>
  );
}

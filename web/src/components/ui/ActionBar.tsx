import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ActionBarProps {
  /** One or two actions, stacked. */
  children: ReactNode;
  className?: string;
}

export function ActionBar({ children, className }: ActionBarProps) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-separator bg-bg/80 backdrop-blur-xl",
        className,
      )}
    >
      <div className="mx-auto flex max-w-[480px] flex-col gap-2 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3">
        {children}
      </div>
    </div>
  );
}

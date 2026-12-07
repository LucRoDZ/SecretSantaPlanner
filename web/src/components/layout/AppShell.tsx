import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface AppShellProps {
  children: ReactNode;
  theme?: "red" | "pine" | "graphite";
  className?: string;
}

export function AppShell({ children, theme, className }: AppShellProps) {
  return (
    <div data-theme={theme} className="min-h-dvh bg-bg text-text">
      <div
        className={cn(
          "mx-auto w-full max-w-[480px] px-5 pb-[calc(var(--action-bar-h,env(safe-area-inset-bottom))+24px)]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

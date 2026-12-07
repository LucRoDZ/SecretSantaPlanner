import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface PageTitleProps {
  children: ReactNode;
  sub?: string;
  className?: string;
}

export function PageTitle({ children, sub, className }: PageTitleProps) {
  return (
    <div className={cn("text-left", className)}>
      <h1 className="font-voice text-large-title font-bold tracking-tight text-text">
        {children}
      </h1>
      {sub ? <p className="mt-3 text-body text-text-2">{sub}</p> : null}
    </div>
  );
}

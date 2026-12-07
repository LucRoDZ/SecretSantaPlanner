import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Fact {
  label: string;
  value: ReactNode;
}

/** One grey strip holding two or three short facts side by side, split by hairlines. */
export function FactStrip({ facts, className }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={cn("flex w-full rounded-tile bg-surface-2 py-4", className)}>
      {facts.map((fact, i) => (
        <div key={fact.label} className={cn("min-w-0 flex-1 px-4", i > 0 && "border-l border-separator")}>
          <dt className="text-secondary text-text-2">{fact.label}</dt>
          <dd className="mt-1 text-title font-semibold tabular-nums text-text">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

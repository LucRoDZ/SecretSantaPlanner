import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

export interface StepProgressProps {
  step: number;
  total: number;
  className?: string;
}

export function StepProgress({ step, total, className }: StepProgressProps) {
  return (
    <div
      role="img"
      aria-label={t("ui.stepOf", { step, total })}
      className={cn("flex gap-2", className)}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          data-filled={i < step}
          className={cn("h-1.5 flex-1 rounded-full", i < step ? "bg-accent" : "bg-track")}
        />
      ))}
    </div>
  );
}

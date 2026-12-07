import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface GiftTagProps {
  children: ReactNode;
  /** "small" is the invite tag (S06); "large" carries the draw (S11), with the only shadow besides the sheet. */
  size?: "small" | "large";
  className?: string;
}

const CUT = "polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%, 0 12px)";

/** The gift tag: top corners cut at 12px, an eyelet, a red string. The app's one festive object. */
export function GiftTag({ children, size = "small", className }: GiftTagProps) {
  const large = size === "large";
  return (
    <div className={cn("relative pt-6", large && "drop-shadow-[0_8px_24px_rgb(0_0_0/0.10)]", className)}>
      <svg
        aria-hidden
        viewBox="0 0 48 32"
        className="absolute left-1/2 top-0 h-8 w-12 -translate-x-1/2 text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M4 2 C 18 2, 20 30, 24 30 C 28 30, 30 2, 44 2" />
      </svg>
      <div
        style={{ clipPath: CUT }}
        className={cn("relative bg-surface px-4 pb-4 pt-8", large && "px-6 pb-6 pt-10")}
      >
        <span
          aria-hidden
          className="absolute left-1/2 top-3 size-3 -translate-x-1/2 rounded-full bg-bg ring-2 ring-accent"
        />
        {children}
      </div>
    </div>
  );
}

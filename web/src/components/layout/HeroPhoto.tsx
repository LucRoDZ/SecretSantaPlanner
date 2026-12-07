import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface HeroPhotoProps {
  /** Placed at the bottom left, over the photo (e.g. a countdown chip). */
  children?: ReactNode;
  height?: "short" | "tall";
}

export function HeroPhoto({ children, height = "short" }: HeroPhotoProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden",
        height === "tall" ? "h-[320px]" : "h-[200px]",
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative static asset */}
      <img
        src="/images/hero.webp"
        alt=""
        className="hero-fade absolute inset-0 size-full object-cover"
      />
      {children ? <div className="absolute bottom-3 left-4">{children}</div> : null}
    </div>
  );
}

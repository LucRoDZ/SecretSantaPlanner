import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TileProps {
  label: string;
  value: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}

const base = "block w-full rounded-tile bg-surface-2 p-4 text-left";
const interactive =
  "transition-colors active:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Grey tile: label above, value below. A link with href, a button with onClick, else static. */
export function Tile({ label, value, onClick, href, className }: TileProps) {
  const content = (
    <>
      <span className="block text-secondary text-text-2">{label}</span>
      <span className="mt-1 block text-title font-semibold tabular-nums text-text">{value}</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cn(base, interactive, className)}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(base, interactive, className)}>
        {content}
      </button>
    );
  }
  return <div className={cn(base, className)}>{content}</div>;
}

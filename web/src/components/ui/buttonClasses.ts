// No "use client": server pages style their links with these classes too.
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

const base =
  "inline-flex h-[60px] w-full items-center justify-center gap-2 rounded-button px-5 " +
  "text-[18px] font-semibold transition-colors select-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent " +
  "disabled:cursor-not-allowed disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent active:bg-accent-pressed",
  secondary: "bg-surface-2 text-text active:bg-surface-3",
  danger: "bg-surface-2 text-danger active:opacity-80",
  ghost: "bg-transparent text-text-2 active:opacity-70",
};

/** Classes of a button, for links that must look like one (`<Link className={buttonClasses()}>`). */
export function buttonClasses(variant: ButtonVariant = "primary", className?: string): string {
  return cn(base, variants[variant], className);
}

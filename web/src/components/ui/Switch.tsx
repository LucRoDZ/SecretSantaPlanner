"use client";

import * as RadixSwitch from "@radix-ui/react-switch";
import { useId, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export interface SwitchProps extends Omit<
  ComponentPropsWithoutRef<typeof RadixSwitch.Root>,
  "children"
> {
  label: string;
}

export function Switch({ label, className, id, ...rest }: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  return (
    <div className={cn("flex min-h-11 w-full items-center justify-between gap-3", className)}>
      <label htmlFor={switchId} className="text-body text-text">
        {label}
      </label>
      <RadixSwitch.Root
        id={switchId}
        className={cn(
          "relative h-[31px] w-[51px] shrink-0 rounded-full bg-surface-3 transition-colors motion-reduce:transition-none",
          "data-[state=checked]:bg-success",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
        {...rest}
      >
        <RadixSwitch.Thumb className="block size-[27px] translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-[22px] motion-reduce:transition-none" />
      </RadixSwitch.Root>
    </div>
  );
}

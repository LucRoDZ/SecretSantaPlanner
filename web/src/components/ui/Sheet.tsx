"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function Sheet({ open, onOpenChange, title, description, children, className }: SheetProps) {
  const reduce = useReducedMotion();
  const spring = { type: "spring", stiffness: 300, damping: 30 } as const;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-40 bg-black/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center">
              <Dialog.Content
                asChild
                forceMount
                {...(description ? {} : { "aria-describedby": undefined })}
              >
                <motion.div
                  className={cn(
                    "pointer-events-auto relative w-full max-w-[480px] rounded-t-sheet bg-surface px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-2 text-text shadow-[0_8px_24px_rgb(0_0_0/0.10)] focus:outline-none",
                    className,
                  )}
                  initial={reduce ? { opacity: 0 } : { y: "100%" }}
                  animate={reduce ? { opacity: 1 } : { y: 0 }}
                  exit={reduce ? { opacity: 0 } : { y: "100%" }}
                  transition={reduce ? { duration: 0.15 } : spring}
                >
                  <div aria-hidden className="mx-auto mb-3 h-[5px] w-9 rounded-full bg-separator" />
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={t("ui.close")}
                      className="absolute right-2 top-2 inline-flex size-11 items-center justify-center rounded-full text-text-2 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <X aria-hidden className="size-5" />
                    </button>
                  </Dialog.Close>
                  <Dialog.Title className="pr-10 text-title font-semibold">{title}</Dialog.Title>
                  {description ? (
                    <Dialog.Description className="mt-1 text-secondary text-text-2">
                      {description}
                    </Dialog.Description>
                  ) : null}
                  <div className="mt-4">{children}</div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

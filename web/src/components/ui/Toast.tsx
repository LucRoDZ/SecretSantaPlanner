"use client";

import * as RadixToast from "@radix-ui/react-toast";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

export interface ToastInput {
  title: string;
  description?: string;
  tone?: "success" | "error";
}

interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = createContext<((input: ToastInput) => void) | null>(null);

export function useToast(): { toast: (input: ToastInput) => void } {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast must be used inside ToastProvider");
  return useMemo(() => ({ toast }), [toast]);
}

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((input: ToastInput) => {
    setItems((current) => [...current, { ...input, id: nextId++ }]);
  }, []);

  const remove = (id: number) => setItems((current) => current.filter((i) => i.id !== id));

  return (
    <ToastContext.Provider value={toast}>
      <RadixToast.Provider duration={4000} swipeDirection="down">
        {children}
        {items.map((item) => {
          const Icon = item.tone === "error" ? CircleAlert : CircleCheck;
          return (
            <RadixToast.Root
              key={item.id}
              type="foreground"
              onOpenChange={(open) => {
                if (!open) remove(item.id);
              }}
              className="flex items-start gap-3 rounded-sheet bg-surface p-3 text-text shadow-[0_8px_24px_rgb(0_0_0/0.10)]"
            >
              <Icon
                aria-hidden
                className={cn(
                  "mt-0.5 size-5 shrink-0",
                  item.tone === "error" ? "text-danger" : "text-success",
                )}
              />
              <div className="min-w-0 flex-1">
                <RadixToast.Title className="text-secondary font-semibold">
                  {item.title}
                </RadixToast.Title>
                {item.description ? (
                  <RadixToast.Description className="text-caption text-text-2">
                    {item.description}
                  </RadixToast.Description>
                ) : null}
              </div>
              <RadixToast.Close
                aria-label={t("ui.dismiss")}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-text-2 focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X aria-hidden className="size-4" />
              </RadixToast.Close>
            </RadixToast.Root>
          );
        })}
        <RadixToast.Viewport className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+88px)] z-50 mx-auto flex w-full max-w-[480px] list-none flex-col gap-2 px-4 outline-none" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}

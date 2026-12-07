"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

export interface ConfirmSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  consequence: string;
  confirmLabel: string;
  onConfirm: () => void | Promise<void>;
  tone?: "default" | "danger";
  /** When set, the user must type this exact text before confirming. */
  confirmText?: string;
}

export function ConfirmSheet({
  open,
  onOpenChange,
  title,
  consequence,
  confirmLabel,
  onConfirm,
  tone = "default",
  confirmText,
}: ConfirmSheetProps) {
  const [typed, setTyped] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (!open) {
      setTyped("");
      setError(null);
    }
  }, [open]);

  const matches = confirmText === undefined || typed === confirmText;

  async function confirm() {
    if (busy.current || !matches) return;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (e) {
      if (e instanceof Error) setError(e.message);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  const danger = tone === "danger";

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={title} description={consequence}>
      <div className="flex flex-col gap-3">
        {danger ? <TriangleAlert aria-hidden className="size-6 text-danger" /> : null}
        {confirmText !== undefined ? (
          <label className="flex flex-col gap-1 text-secondary text-text-2">
            {t("ui.confirmTypeHint", { value: confirmText })}
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-h-11 rounded-field border border-separator bg-surface px-3 text-body text-text focus-visible:outline-2 focus-visible:outline-accent"
            />
          </label>
        ) : null}
        {error ? (
          <p role="alert" className="text-secondary text-danger">
            {error}
          </p>
        ) : null}
        <Button
          variant={danger ? "danger" : "primary"}
          loading={loading}
          disabled={!matches}
          onClick={confirm}
        >
          {confirmLabel}
        </Button>
        <Button variant="ghost" onClick={() => onOpenChange(false)}>
          {t("ui.cancel")}
        </Button>
      </div>
    </Sheet>
  );
}

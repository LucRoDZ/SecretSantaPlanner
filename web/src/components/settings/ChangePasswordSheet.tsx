"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { ApiError, api } from "@/lib/api";
import { t } from "@/lib/i18n";

export function ChangePasswordSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [currentError, setCurrentError] = useState<string>();
  const [nextError, setNextError] = useState<string>();
  const [formError, setFormError] = useState<string>();

  const mutation = useMutation({
    mutationFn: () =>
      api<void>("/api/me/password", {
        method: "PUT",
        json: { current_password: current, new_password: next },
      }),
    onSuccess: () => {
      setCurrent("");
      setNext("");
      onOpenChange(false);
      toast({ title: t("settings.passwordSaved"), tone: "success" });
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === "WRONG_PASSWORD") setCurrentError(e.message);
      else if (e instanceof ApiError && e.code === "WEAK_PASSWORD") setNextError(e.message);
      else setFormError(e instanceof ApiError ? e.message : t("errors.generic"));
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    setCurrentError(undefined);
    setNextError(undefined);
    setFormError(undefined);
    if (!current) {
      setCurrentError(t("settings.passwordRequired"));
      return;
    }
    if (next.length < 10) {
      setNextError(t("settings.passwordTooShort"));
      return;
    }
    mutation.mutate();
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("settings.passwordTitle")}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <PasswordField
          label={t("settings.currentPasswordLabel")}
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          error={currentError}
        />
        <PasswordField
          label={t("settings.newPasswordLabel")}
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          error={nextError}
        />
        {formError ? (
          <p role="alert" className="text-secondary text-danger">
            {formError}
          </p>
        ) : null}
        <Button type="submit" loading={mutation.isPending}>
          {t("settings.passwordSubmit")}
        </Button>
      </form>
    </Sheet>
  );
}

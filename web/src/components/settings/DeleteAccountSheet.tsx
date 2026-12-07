"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { Sheet } from "@/components/ui/Sheet";
import { ApiError, api } from "@/lib/api";
import { t } from "@/lib/i18n";
import { ME_QUERY_KEY } from "@/lib/session";

export function DeleteAccountSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [formError, setFormError] = useState<string>();

  const mutation = useMutation({
    mutationFn: () => api<void>("/api/me", { method: "DELETE", json: { password } }),
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(ME_QUERY_KEY, null);
      router.replace("/");
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === "WRONG_PASSWORD") setFieldError(e.message);
      else setFormError(e instanceof ApiError ? e.message : t("errors.generic"));
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    setFieldError(undefined);
    setFormError(undefined);
    if (!password) {
      setFieldError(t("settings.passwordRequired"));
      return;
    }
    mutation.mutate();
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("settings.deleteTitle")}
      description={t("settings.deleteConsequence")}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <PasswordField
          label={t("settings.deletePasswordLabel")}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldError}
        />
        {formError ? (
          <p role="alert" className="text-secondary text-danger">
            {formError}
          </p>
        ) : null}
        <Button type="submit" variant="danger" loading={mutation.isPending}>
          {t("settings.deleteConfirm")}
        </Button>
      </form>
    </Sheet>
  );
}

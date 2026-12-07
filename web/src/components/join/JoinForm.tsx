"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { ApiError } from "@/lib/api";
import { useJoinGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

export type JoinOutcome = "member" | "drawn" | "full";

export interface JoinFormProps {
  code: string;
  defaultName: string;
  /** The API says the situation changed: show the matching state instead of the form. */
  onOutcome: (outcome: JoinOutcome) => void;
}

const OUTCOMES: Record<string, JoinOutcome> = {
  ALREADY_MEMBER: "member",
  GROUP_DRAWN: "drawn",
  GROUP_FULL: "full",
};

export function JoinForm({ code, defaultName, onOutcome }: JoinFormProps) {
  const router = useRouter();
  const join = useJoinGroup(code);
  const sending = useRef(false);
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    const value = name.trim();
    if (value.length < 2 || value.length > 30) {
      setError(t("join.displayNameInvalid"));
      return;
    }
    setError(null);
    setFormError(null);
    sending.current = true;
    join.mutate(
      { display_name: value },
      {
        onSuccess: (detail) => router.push(`/groups/${detail.id}`),
        onError: (err) => {
          sending.current = false;
          const known = err instanceof ApiError ? OUTCOMES[err.code] : undefined;
          if (known) onOutcome(known);
          else if (err instanceof ApiError && err.code === "VALIDATION_ERROR") {
            setError(err.fields?.[0]?.message ?? err.message);
          } else setFormError(err instanceof ApiError ? err.message : t("errors.generic"));
        },
      },
    );
  }

  return (
    <>
      <form id="join-form" onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-4">
        <TextField
          label={t("join.displayNameLabel")}
          hint={t("join.displayNameHint")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          autoComplete="nickname"
          error={error ?? undefined}
        />
        {formError ? (
          <p role="alert" className="text-secondary text-danger">
            {formError}
          </p>
        ) : null}
      </form>
      <ActionBar>
        <Button type="submit" form="join-form" loading={join.isPending || join.isSuccess}>
          {t("join.submit")}
        </Button>
      </ActionBar>
    </>
  );
}

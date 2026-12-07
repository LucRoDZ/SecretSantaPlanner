"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { api, ApiError } from "@/lib/api";
import { t } from "@/lib/i18n";
import { authUrl, safeNext } from "@/lib/next-param";
import { useMe, useSetMe } from "@/lib/session";
import type { User } from "@/lib/types";

function buildSchema() {
  return z.object({
    pseudo: z.string().min(1, t("auth.required")),
    password: z.string().min(1, t("auth.required")),
  });
}

type Values = z.infer<ReturnType<typeof buildSchema>>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const target = safeNext(next);
  const expired = searchParams.get("expired") === "1";
  const setMe = useSetMe();
  const me = useMe();
  const sending = useRef(false);
  const [formError, setFormError] = useState<string | null>(null);

  const schema = useMemo(buildSchema, []);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { pseudo: "", password: "" },
  });

  useEffect(() => {
    if (me.data) router.replace(target);
  }, [me.data, router, target]);

  const mutation = useMutation({
    mutationFn: (values: Values) => api<User>("/api/auth/login", { method: "POST", json: values }),
    meta: { authRequired: false },
    onSuccess: (user) => {
      setMe(user);
      router.replace(target);
    },
    onError: (error) => {
      sending.current = false;
      if (error instanceof ApiError && error.status === 429) {
        setFormError(t("login.tooManyTries"));
      } else if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError(t("errors.generic"));
      }
    },
  });

  const onSubmit = handleSubmit((values) => {
    if (sending.current) return;
    sending.current = true;
    setFormError(null);
    mutation.mutate(values);
  });

  return (
    <>
      {expired ? (
        <p role="status" className="mb-4 rounded-card bg-accent-soft px-4 py-3 text-secondary">
          {t("login.sessionExpired")}
        </p>
      ) : null}
      <form id="login-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label={t("auth.pseudoLabel")}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.pseudo?.message}
          {...register("pseudo")}
        />
        <PasswordField
          label={t("auth.passwordLabel")}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        {formError ? (
          <p role="alert" className="text-secondary text-danger">
            {formError}
          </p>
        ) : null}
        <p className="text-center text-secondary text-text-2">
          {t("login.noAccount")}{" "}
          <Link
            href={authUrl("/register", next)}
            className="inline-flex min-h-11 items-center font-semibold text-accent"
          >
            {t("login.createAccountLink")}
          </Link>
        </p>
      </form>
      <ActionBar>
        <Button type="submit" form="login-form" loading={mutation.isPending || mutation.isSuccess}>
          {t("login.submit")}
        </Button>
      </ActionBar>
    </>
  );
}

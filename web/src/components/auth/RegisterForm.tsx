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
import { PasswordStrength } from "./PasswordStrength";
import { PhotoPicker } from "./PhotoPicker";

const PSEUDO_RE = /^[A-Za-z0-9._-]{3,20}$/;

function buildSchema() {
  return z
    .object({
      pseudo: z.string().regex(PSEUDO_RE, t("auth.pseudoInvalid")),
      password: z.string().min(10, t("auth.passwordTooShort")),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, {
      path: ["confirm"],
      message: t("auth.passwordMismatch"),
    });
}

type Values = z.infer<ReturnType<typeof buildSchema>>;
type Field = "pseudo" | "password" | "confirm";

const CODE_TO_FIELD: Record<string, "pseudo" | "password" | "photo"> = {
  PSEUDO_TAKEN: "pseudo",
  INVALID_PSEUDO: "pseudo",
  WEAK_PASSWORD: "password",
  INVALID_IMAGE: "photo",
};

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const target = safeNext(next);
  const setMe = useSetMe();
  const me = useMe();
  const sending = useRef(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoError, setPhotoError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);

  const schema = useMemo(buildSchema, []);
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { pseudo: "", password: "", confirm: "" },
  });
  const pseudo = watch("pseudo");
  const password = watch("password");

  useEffect(() => {
    if (me.data) router.replace(target);
  }, [me.data, router, target]);

  const mutation = useMutation({
    mutationFn: (values: Values) => {
      const formData = new FormData();
      formData.append("pseudo", values.pseudo);
      formData.append("password", values.password);
      if (photo) formData.append("avatar", photo, "avatar.jpg");
      return api<User>("/api/auth/register", { method: "POST", formData });
    },
    meta: { authRequired: false },
    onSuccess: (user) => {
      setMe(user);
      router.replace(target);
    },
    onError: (error) => {
      sending.current = false;
      if (!(error instanceof ApiError)) {
        setFormError(t("errors.generic"));
        return;
      }
      const field = CODE_TO_FIELD[error.code];
      if (field === "photo") {
        setPhotoError(error.message);
        return;
      }
      if (field) {
        setError(field, { message: error.message }, { shouldFocus: true });
        return;
      }
      const known = (error.fields ?? []).filter((f): f is { field: Field; message: string } =>
        ["pseudo", "password"].includes(f.field),
      );
      if (known.length > 0) {
        known.forEach((f, i) => setError(f.field, { message: f.message }, { shouldFocus: i === 0 }));
        return;
      }
      setFormError(error.message);
    },
  });

  const onSubmit = handleSubmit((values) => {
    if (sending.current) return;
    sending.current = true;
    setFormError(null);
    setPhotoError(undefined);
    mutation.mutate(values);
  });

  return (
    <>
      <form id="register-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <PhotoPicker value={photo} onChange={setPhoto} error={photoError} />
        <TextField
          label={t("auth.pseudoLabel")}
          hint={t("auth.pseudoHint")}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.pseudo?.message}
          {...register("pseudo")}
        />
        <PasswordField
          label={t("auth.passwordLabel")}
          autoComplete="new-password"
          error={errors.password?.message}
          strength={<PasswordStrength password={password} pseudo={pseudo} />}
          {...register("password")}
        />
        <PasswordField
          label={t("auth.passwordConfirmLabel")}
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register("confirm")}
        />
        {formError ? (
          <p role="alert" className="text-secondary text-danger">
            {formError}
          </p>
        ) : null}
        <p className="text-center text-secondary text-text-2">
          {t("register.haveAccount")}{" "}
          <Link
            href={authUrl("/login", next)}
            className="inline-flex min-h-11 items-center font-semibold text-accent"
          >
            {t("register.logInLink")}
          </Link>
        </p>
        <p className="text-center text-caption text-text-2">
          <Link href="/privacy" className="inline-flex min-h-11 items-center underline">
            {t("register.privacyNote")}
          </Link>
        </p>
      </form>
      <ActionBar>
        <Button type="submit" form="register-form" loading={mutation.isPending || mutation.isSuccess}>
          {t("register.submit")}
        </Button>
      </ActionBar>
    </>
  );
}

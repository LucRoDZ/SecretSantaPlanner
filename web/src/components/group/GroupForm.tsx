"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { TextArea } from "@/components/ui/TextArea";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { GroupCreate } from "@/lib/types";
import { BUDGET_MAX, BUDGET_MIN, BudgetField } from "./BudgetField";
import { ThemePicker } from "./ThemePicker";

const FIELDS = ["name", "budget_max", "exchange_date", "description", "theme"] as const;
type Field = (typeof FIELDS)[number];

function buildSchema() {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t("groupForm.nameInvalid"))
      .max(60, t("groupForm.nameInvalid")),
    budget_max: z
      .number(t("groupForm.budgetInvalid"))
      .int(t("groupForm.budgetInvalid"))
      .min(BUDGET_MIN, t("groupForm.budgetInvalid"))
      .max(BUDGET_MAX, t("groupForm.budgetInvalid"))
      .nullable(),
    exchange_date: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, t("groupForm.dateInvalid")),
    description: z.string().max(280, t("groupForm.descriptionInvalid")),
    theme: z.enum(["red", "pine", "graphite"]),
  });
}

type Values = z.infer<ReturnType<typeof buildSchema>>;

export interface GroupFormProps {
  initial?: Partial<GroupCreate>;
  /** After the draw only the name and the message stay editable. */
  lockedFields?: boolean;
  submitLabel: string;
  onSubmit: (values: GroupCreate) => Promise<void>;
}

export function GroupForm({ initial, lockedFields = false, submitLabel, onSubmit }: GroupFormProps) {
  const formId = useId();
  const dateId = useId();
  const { toast } = useToast();
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const schema = useMemo(buildSchema, []);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? "",
      budget_max: initial?.budget_max === undefined ? null : initial.budget_max,
      exchange_date: initial?.exchange_date ?? "",
      description: initial?.description ?? "",
      theme: initial?.theme ?? "red",
    },
  });

  const submit = handleSubmit(async (values) => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    try {
      await onSubmit({
        name: values.name,
        budget_max: values.budget_max,
        exchange_date: values.exchange_date === "" ? null : values.exchange_date,
        description: values.description.trim() === "" ? null : values.description.trim(),
        theme: values.theme,
        // Phase 7 contract: kept as given until the stepper (cluster B) edits them.
        budget_min: initial?.budget_min ?? null,
        currency: initial?.currency ?? "EUR",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        const known = (error.fields ?? []).filter((f): f is { field: Field; message: string } =>
          (FIELDS as readonly string[]).includes(f.field),
        );
        if (error.code === "VALIDATION_ERROR" && known.length > 0) {
          known.forEach((f, i) => setError(f.field, { message: f.message }, { shouldFocus: i === 0 }));
          return;
        }
        toast({ title: error.message, tone: "error" });
        return;
      }
      toast({ title: t("errors.generic"), tone: "error" });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  });

  return (
    <>
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-6">
        <TextField
          label={t("groupForm.nameLabel")}
          maxLength={60}
          autoComplete="off"
          error={errors.name?.message}
          {...register("name")}
        />
        <Controller
          control={control}
          name="budget_max"
          render={({ field }) => (
            <BudgetField
              value={field.value}
              onChange={field.onChange}
              disabled={lockedFields}
              error={errors.budget_max?.message}
            />
          )}
        />
        <div className="flex flex-col gap-1">
          <label htmlFor={dateId} className="text-secondary font-semibold text-text">
            {t("groupForm.dateLabel")}
          </label>
          <input
            id={dateId}
            type="date"
            disabled={lockedFields}
            aria-invalid={errors.exchange_date ? true : undefined}
            className="h-14 w-full rounded-field border border-separator bg-surface px-4 text-body text-text focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
            {...register("exchange_date")}
          />
          <p className={errors.exchange_date ? "text-caption text-danger" : "text-caption text-text-2"} role={errors.exchange_date ? "alert" : undefined}>
            {errors.exchange_date?.message ?? t("groupForm.dateHint")}
          </p>
        </div>
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <TextArea
              label={t("groupForm.descriptionLabel")}
              maxLength={280}
              showCount
              rows={3}
              error={errors.description?.message}
              name={field.name}
              ref={field.ref}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          control={control}
          name="theme"
          render={({ field }) => (
            <ThemePicker value={field.value} onChange={field.onChange} disabled={lockedFields} />
          )}
        />
        {lockedFields ? (
          <p className="text-secondary text-text-2">{t("groupForm.lockedHint")}</p>
        ) : null}
      </form>
      <ActionBar>
        <Button type="submit" form={formId} loading={busy}>
          {submitLabel}
        </Button>
      </ActionBar>
    </>
  );
}

"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { budgetFromGroup, budgetPayload, type BudgetState } from "@/components/create/budget";
import { DateTile } from "@/components/create/DateTile";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { TextArea } from "@/components/ui/TextArea";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { GroupCreate } from "@/lib/types";
import { BudgetField } from "./BudgetField";

type Errors = Partial<Record<"name" | "exchange_date" | "description" | "budget", string>>;

export interface GroupFormProps {
  initial?: Partial<GroupCreate>;
  /** After the draw only the name and the message stay editable. */
  lockedFields?: boolean;
  submitLabel: string;
  onSubmit: (values: GroupCreate) => Promise<void>;
}

/** The creation fields on one page (group settings). */
export function GroupForm({ initial, lockedFields = false, submitLabel, onSubmit }: GroupFormProps) {
  const formId = useId();
  const { toast } = useToast();
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(initial?.name ?? "");
  const [date, setDate] = useState(initial?.exchange_date ?? "");
  const [message, setMessage] = useState(initial?.description ?? "");
  const [budget, setBudget] = useState<BudgetState>(() => budgetFromGroup(initial ?? {}));
  const [errors, setErrors] = useState<Errors>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    const length = name.trim().length;
    if (length < 2 || length > 60) {
      setErrors({ name: t("groupForm.nameInvalid") });
      return;
    }
    sending.current = true;
    setBusy(true);
    setErrors({});
    try {
      await onSubmit({
        name: name.trim(),
        exchange_date: date === "" ? null : date,
        description: message.trim() === "" ? null : message.trim(),
        theme: initial?.theme ?? "red",
        ...budgetPayload(budget),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        const found: Errors = {};
        if (error.code === "VALIDATION_ERROR") {
          for (const f of error.fields ?? []) {
            if (f.field === "name") found.name = f.message;
            else if (f.field === "exchange_date") found.exchange_date = f.message;
            else if (f.field === "description") found.description = f.message;
            else if (f.field.startsWith("budget") || f.field === "currency") found.budget = f.message;
          }
        }
        if (Object.keys(found).length > 0) {
          setErrors(found);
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
  }

  return (
    <>
      <form id={formId} onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-6">
        <TextField
          label={t("groupForm.nameLabel")}
          maxLength={60}
          autoComplete="off"
          value={name}
          error={errors.name}
          onChange={(e) => setName(e.target.value)}
        />
        <DateTile value={date} onChange={setDate} disabled={lockedFields} error={errors.exchange_date} />
        <TextArea
          label={t("groupForm.descriptionLabel")}
          maxLength={280}
          showCount
          rows={3}
          value={message}
          error={errors.description}
          onChange={(e) => setMessage(e.target.value)}
        />
        <BudgetField value={budget} onChange={setBudget} disabled={lockedFields} error={errors.budget} />
        {lockedFields ? <p className="text-secondary text-text-2">{t("groupForm.lockedHint")}</p> : null}
      </form>
      <ActionBar>
        <Button type="submit" form={formId} loading={busy}>
          {submitLabel}
        </Button>
      </ActionBar>
    </>
  );
}

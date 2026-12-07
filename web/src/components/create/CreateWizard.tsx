"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BudgetField } from "@/components/group/BudgetField";
import { AppShell } from "@/components/layout/AppShell";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { StepProgress } from "@/components/ui/StepProgress";
import { TextArea } from "@/components/ui/TextArea";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { GroupCreate } from "@/lib/types";
import { budgetPayload, DEFAULT_BUDGET, type BudgetState } from "./budget";
import { DateTile } from "./DateTile";

export interface CreateWizardProps {
  /** Creates the group; the page then moves on. Rejects with an ApiError on a server refusal. */
  onSubmit: (values: GroupCreate) => Promise<void>;
}

type Errors = Partial<Record<"name" | "exchange_date" | "description" | "budget", string>>;

const STEP_OF_FIELD: Record<string, 1 | 2> = {
  name: 1,
  exchange_date: 1,
  description: 1,
  budget_min: 2,
  budget_max: 2,
  currency: 2,
};

export function CreateWizard({ onSubmit }: CreateWizardProps) {
  const { toast } = useToast();
  const sending = useRef(false);
  const stepTwo = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<1 | 2>(1);
  // The Continue button that had focus is gone: start step 2 on the chosen budget mode.
  useEffect(() => {
    if (step !== 2) return;
    stepTwo.current?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus();
  }, [step]);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [budget, setBudget] = useState<BudgetState>(DEFAULT_BUDGET);
  const [errors, setErrors] = useState<Errors>({});

  function next(event: FormEvent) {
    event.preventDefault();
    const length = name.trim().length;
    if (length < 2 || length > 60) {
      setErrors({ name: t("groupForm.nameInvalid") });
      return;
    }
    setErrors({});
    setStep(2);
  }

  async function create() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setErrors({});
    try {
      await onSubmit({
        name: name.trim(),
        exchange_date: date === "" ? null : date,
        description: message.trim() === "" ? null : message.trim(),
        theme: "red",
        ...budgetPayload(budget),
      });
    } catch (error) {
      // Only a failure re-enables the button: after a success the page is navigating away.
      sending.current = false;
      setBusy(false);
      if (error instanceof ApiError) {
        const fields = error.code === "VALIDATION_ERROR" ? (error.fields ?? []) : [];
        const known = fields.filter((f) => f.field in STEP_OF_FIELD);
        if (known.length > 0) {
          const found: Errors = {};
          for (const f of known) {
            if (f.field === "name") found.name = f.message;
            else if (f.field === "exchange_date") found.exchange_date = f.message;
            else if (f.field === "description") found.description = f.message;
            else found.budget = f.message;
          }
          setErrors(found);
          // The name sits on step 1; a budget problem stays where the user is.
          if (known.some((f) => STEP_OF_FIELD[f.field] === 1)) setStep(1);
          return;
        }
        toast({ title: error.message, tone: "error" });
        return;
      }
      toast({ title: t("create.createError"), tone: "error" });
    }
  }

  if (step === 1) {
    return (
      <AppShell>
        <div className="relative -mx-4">
          <HeroPhoto height="short" />
          <NavBar overPhoto back={{ href: "/groups" }} />
          <StepProgress
            step={1}
            total={3}
            className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+56px)]"
          />
        </div>
        <form id="create-step-1" onSubmit={next} noValidate className="flex flex-col gap-6">
          <PageTitle>{t("create.title")}</PageTitle>
          <TextField
            label={t("groupForm.nameLabel")}
            maxLength={60}
            autoComplete="off"
            value={name}
            error={errors.name}
            onChange={(e) => setName(e.target.value)}
          />
          <DateTile value={date} onChange={setDate} error={errors.exchange_date} />
          <TextArea
            label={t("groupForm.descriptionLabel")}
            maxLength={280}
            showCount
            rows={3}
            value={message}
            error={errors.description}
            onChange={(e) => setMessage(e.target.value)}
          />
        </form>
        <ActionBar>
          <Button type="submit" form="create-step-1">
            {t("create.continue")}
          </Button>
        </ActionBar>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <NavBar back={{ onClick: () => setStep(1) }} />
      <StepProgress step={2} total={3} />
      <div ref={stepTwo} className="mt-6 flex flex-col gap-8">
        <PageTitle sub={t("create.budgetSub")}>
          <span className="block">{t("create.budgetTitleLine1")}</span>
          <span className="block">{t("create.budgetTitleLine2")}</span>
        </PageTitle>
        <BudgetField value={budget} onChange={setBudget} error={errors.budget} />
      </div>
      <ActionBar>
        <Button loading={busy} onClick={() => void create()}>
          {t("groups.newSubmit")}
        </Button>
      </ActionBar>
    </AppShell>
  );
}

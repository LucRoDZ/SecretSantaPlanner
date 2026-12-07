"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { t, type MessageKey } from "@/lib/i18n";

type Scorer = (password: string, userInputs: string[]) => number;

let loader: Promise<Scorer> | null = null;

/** The dictionaries are big: fetched on first use only. */
function loadScorer(): Promise<Scorer> {
  loader ??= Promise.all([
    import("@zxcvbn-ts/core"),
    import("@zxcvbn-ts/language-common"),
    import("@zxcvbn-ts/language-en"),
  ]).then(([core, common, en]) => {
    const factory = new core.ZxcvbnFactory({
      translations: en.translations,
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...en.dictionary },
    });
    return (password, userInputs) => factory.check(password, userInputs).score;
  });
  return loader;
}

export interface PasswordStrengthProps {
  password: string;
  /** Words to penalise, typically the username. */
  pseudo?: string;
}

export function PasswordStrength({ password, pseudo }: PasswordStrengthProps) {
  const [result, setResult] = useState<{ password: string; score: number } | null>(null);

  useEffect(() => {
    if (!password) return;
    let cancelled = false;
    loadScorer().then((score) => {
      if (!cancelled) setResult({ password, score: score(password, pseudo ? [pseudo] : []) });
    });
    return () => {
      cancelled = true;
    };
  }, [password, pseudo]);

  if (!password || result?.password !== password) return <div className="mt-2 min-h-10" />;
  const score = result.score;
  const filled = Math.max(1, score);
  const tone = score <= 1 ? "bg-danger" : score === 2 ? "bg-accent" : "bg-success";

  return (
    <div className="mt-2 min-h-10">
      <div
        role="meter"
        aria-label={t("password.strengthLabel")}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
        className="flex gap-1"
      >
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={cn("h-1.5 flex-1 rounded-full", n <= filled ? tone : "bg-surface-2")}
          />
        ))}
      </div>
      <p aria-live="polite" className="mt-1 text-caption text-text-2">
        {t(`password.strength${score}` as MessageKey)}
      </p>
    </div>
  );
}

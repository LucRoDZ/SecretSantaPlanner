import type { ReactNode } from "react";
import { PageTitle } from "@/components/ui/PageTitle";

export interface ErrorScreenProps {
  title: string;
  body: string;
  action?: ReactNode;
}

/** Full-page error state (S15): what happened, what to do, one action. */
export function ErrorScreen({ title, body, action }: ErrorScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4 pb-8 pt-24">
      <PageTitle sub={body}>{title}</PageTitle>
      {action ? <div className="mt-auto flex flex-col gap-2 pt-8">{action}</div> : null}
    </main>
  );
}

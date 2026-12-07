import type { ReactNode } from "react";

export interface ErrorScreenProps {
  title: string;
  body: string;
  action?: ReactNode;
}

/** Full-page error state (S15): what happened, what to do, one action. */
export function ErrorScreen({ title, body, action }: ErrorScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-4 py-10">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M16 10h32l8 8v34a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V18z"
          stroke="var(--color-text)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M22 30l20 14M42 30L22 44" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <h1 className="font-voice mt-6 text-[32px] leading-[1.15]">{title}</h1>
      <p className="text-body text-text-2 mt-3">{body}</p>
      {action ? <div className="mt-8 flex flex-col gap-3">{action}</div> : null}
    </main>
  );
}

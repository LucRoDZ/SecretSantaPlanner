import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("login.title"),
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4 pt-8 pb-40">
      <h1 className="font-voice mb-6 text-[32px] leading-[1.1]">{t("login.title")}</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}

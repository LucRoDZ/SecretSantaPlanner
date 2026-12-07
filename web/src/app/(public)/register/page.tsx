import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("register.title"),
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4 pt-8 pb-40">
      <h1 className="font-voice text-[32px] leading-[1.1]">{t("register.title")}</h1>
      <p className="mt-2 mb-6 text-body text-text-2">{t("register.lead")}</p>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </main>
  );
}

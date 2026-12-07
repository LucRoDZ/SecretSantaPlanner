import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("register.title"),
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col pb-48">
      <NavBar back={{ href: "/" }} />
      <div className="px-5">
        <PageTitle className="mb-6" sub={t("register.lead")}>
          {t("register.title")}
        </PageTitle>
        <Suspense>
          <RegisterForm />
        </Suspense>
      </div>
    </main>
  );
}

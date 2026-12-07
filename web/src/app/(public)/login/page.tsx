import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("login.title"),
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col pb-48">
      <NavBar back={{ href: "/" }} />
      <div className="px-4">
        <PageTitle className="mb-6">{t("login.title")}</PageTitle>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}

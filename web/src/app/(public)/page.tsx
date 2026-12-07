import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { PageTitle } from "@/components/ui/PageTitle";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("common.appName"),
};

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col">
      <HeroPhoto height="tall" />
      <div className="px-5">
        <Logo />
        <PageTitle
          className="mt-3"
          sub={t("home.lead")}
        >
          <span className="block">{t("home.titleLine1")}</span>
          <span className="block">{t("home.titleLine2")}</span>
        </PageTitle>
      </div>
      <div className="mt-auto flex flex-col gap-2 px-5 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-8">
        <Link href="/register" className={buttonClasses("primary")}>
          {t("home.createAccount")}
        </Link>
        <Link href="/login" className={buttonClasses("ghost")}>
          {t("home.logIn")}
        </Link>
        <Link
          href="/privacy"
          className="inline-flex min-h-11 items-center justify-center text-secondary text-text-2 underline"
        >
          {t("home.privacy")}
        </Link>
      </div>
    </main>
  );
}

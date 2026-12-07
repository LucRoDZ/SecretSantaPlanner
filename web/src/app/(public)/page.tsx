import type { Metadata } from "next";
import Link from "next/link";
import { HomeIllustration } from "@/components/brand/HomeIllustration";
import { Logo } from "@/components/brand/Logo";
import { ActionBar } from "@/components/ui/ActionBar";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("common.appName"),
};

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4 pt-6 pb-40">
      <Logo />
      <h1 className="font-voice mt-10 text-[40px] leading-[1.1]">
        <span className="block">{t("home.titleLine1")}</span>
        <span className="block">{t("home.titleLine2")}</span>
      </h1>
      <p className="text-body text-text-2 mt-4">{t("home.lead")}</p>
      <div className="mt-8 flex flex-1 items-start">
        <HomeIllustration />
      </div>
      <ActionBar>
        <Link href="/register" className={buttonClasses("primary")}>
          {t("home.createAccount")}
        </Link>
        <Link href="/login" className={buttonClasses("secondary")}>
          {t("home.logIn")}
        </Link>
        <Link
          href="/privacy"
          className="inline-flex min-h-11 items-center justify-center text-secondary text-text-2 underline"
        >
          {t("home.privacy")}
        </Link>
      </ActionBar>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: `${t("privacy.title")} · ${t("common.appName")}`,
};

const SECTIONS = [
  { title: "privacy.whoTitle", body: "privacy.whoBody" },
  { title: "privacy.howLongTitle", body: "privacy.howLongBody" },
  { title: "privacy.deleteTitle", body: "privacy.deleteBody" },
  { title: "privacy.cookieTitle", body: "privacy.cookieBody" },
] as const;

/** Public privacy notice (section 14, RGPD): readable without an account. */
export default function PrivacyPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="font-voice text-large-title text-text">{t("privacy.title")}</h1>
        <p className="text-body text-text-2">{t("privacy.lead")}</p>
      </header>
      <section className="flex flex-col gap-3">
        <h2 className="text-title font-semibold text-text">{t("privacy.collectedTitle")}</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-body text-text">
          <li>{t("privacy.collectedPseudo")}</li>
          <li>{t("privacy.collectedPhoto")}</li>
          <li>{t("privacy.collectedGroups")}</li>
        </ul>
        <p className="text-body font-semibold text-text">{t("privacy.noEmail")}</p>
      </section>
      {SECTIONS.map((s) => (
        <section key={s.title} className="flex flex-col gap-2">
          <h2 className="text-title font-semibold text-text">{t(s.title)}</h2>
          <p className="text-body text-text">{t(s.body)}</p>
        </section>
      ))}
      <Link href="/" className="inline-flex min-h-11 items-center text-body font-semibold text-accent">
        {t("privacy.back")}
      </Link>
    </main>
  );
}

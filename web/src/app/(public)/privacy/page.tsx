import type { Metadata } from "next";
import Link from "next/link";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { buttonClasses } from "@/components/ui/buttonClasses";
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
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col pb-10">
      <NavBar back={{ href: "/" }} />
      <div className="flex flex-col gap-8 px-5">
        <PageTitle sub={t("privacy.lead")}>{t("privacy.title")}</PageTitle>
        <section className="flex flex-col gap-3">
          <h2 className="font-voice text-title font-semibold text-text">{t("privacy.shortTitle")}</h2>
          <ol className="flex flex-col gap-2 text-body font-semibold text-text">
            <li>{t("privacy.short1")}</li>
            <li>{t("privacy.short2")}</li>
            <li>{t("privacy.short3")}</li>
          </ol>
        </section>
        <section className="flex flex-col gap-3 rounded-tile bg-surface-2 p-4">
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
            <p className="text-body text-text-2">{t(s.body)}</p>
          </section>
        ))}
        <Link href="/" className={buttonClasses("secondary")}>
          {t("privacy.back")}
        </Link>
      </div>
    </main>
  );
}

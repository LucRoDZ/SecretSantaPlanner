import Link from "next/link";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

/** Placeholder until task 3.7 (S04): somewhere to land after login. */
export default function GroupsPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-4 px-4 pt-14">
      <h1 className="text-large-title font-semibold">{t("groups.placeholderTitle")}</h1>
      <p className="text-text-2">{t("groups.placeholderLead")}</p>
      <Link href="/settings" className={buttonClasses("secondary")}>
        {t("settings.title")}
      </Link>
    </main>
  );
}

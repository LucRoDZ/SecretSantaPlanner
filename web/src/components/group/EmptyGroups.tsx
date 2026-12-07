import Link from "next/link";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

export function EmptyGroups() {
  return (
    <div className="flex flex-col items-start gap-4 pt-6">
      <svg
        role="img"
        aria-label={t("groups.emptyIllustration")}
        viewBox="0 0 160 140"
        className="h-36 w-40 text-accent"
      >
        <rect x="24" y="58" width="112" height="70" rx="10" fill="currentColor" />
        <rect x="16" y="40" width="128" height="26" rx="8" fill="currentColor" opacity="0.8" />
        <rect x="72" y="40" width="16" height="88" fill="var(--color-surface)" />
        <path
          d="M80 40c-8-22-34-24-34-8 0 12 22 10 34 8zm0 0c8-22 34-24 34-8 0 12-22 10-34 8z"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      </svg>
      <h2 className="text-title font-semibold text-text">{t("groups.emptyTitle")}</h2>
      <p className="text-text-2">{t("groups.emptyLead")}</p>
      <Link href="/groups/new" className={buttonClasses("primary")}>
        {t("groups.newGroup")}
      </Link>
    </div>
  );
}

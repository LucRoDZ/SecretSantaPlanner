import { t } from "@/lib/i18n";

/** Small brand mark: a gift tag with cut top corners, an eyelet and a red string, plus the app name. */
export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M8 3h8l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6z"
          stroke="var(--color-text)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="7" r="1.25" stroke="var(--color-text)" strokeWidth="1.5" />
        <path
          d="M12 7c-2-3-5-3-7-5"
          stroke="var(--color-accent)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-body font-semibold">{t("common.appName")}</span>
    </div>
  );
}

import { t } from "@/lib/i18n";

/** Discreet text brand mark. */
export function Logo() {
  return <span className="text-secondary font-semibold text-text-2">{t("common.appName")}</span>;
}

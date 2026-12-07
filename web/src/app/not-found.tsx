import Link from "next/link";
import { ErrorScreen } from "@/components/errors/ErrorScreen";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <ErrorScreen
      title={t("errorPages.notFoundTitle")}
      body={t("errorPages.notFoundBody")}
      action={
        <>
          <Link href="/groups" className={buttonClasses("primary")}>
            {t("errorPages.myGroups")}
          </Link>
          <Link href="/" className={buttonClasses("secondary")}>
            {t("errorPages.home")}
          </Link>
        </>
      }
    />
  );
}

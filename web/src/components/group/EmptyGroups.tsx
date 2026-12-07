import Link from "next/link";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { t } from "@/lib/i18n";

export function EmptyGroups() {
  return (
    <div className="flex flex-col gap-4 pt-2">
      <div className="-mx-5">
        <HeroPhoto height="short" />
      </div>
      <h2 className="text-title font-semibold text-text">{t("groups.emptyTitle")}</h2>
      <p className="text-body text-text-2">{t("groups.emptyLead")}</p>
      <Link href="/groups/new" className={buttonClasses("primary")}>
        {t("groups.newGroup")}
      </Link>
    </div>
  );
}

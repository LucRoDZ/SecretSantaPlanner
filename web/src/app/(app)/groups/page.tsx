import { Plus, Settings } from "lucide-react";
import Link from "next/link";
import { GroupList } from "@/components/group/GroupList";
import { AppShell } from "@/components/layout/AppShell";
import { NavBar } from "@/components/ui/NavBar";
import { PageTitle } from "@/components/ui/PageTitle";
import { t } from "@/lib/i18n";

const roundLink =
  "inline-flex size-11 items-center justify-center rounded-full text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function GroupsPage() {
  return (
    <AppShell>
      <NavBar
        actions={
          <div className="flex items-center gap-1">
            <Link href="/settings" aria-label={t("groups.settings")} className={roundLink}>
              <Settings aria-hidden className="size-6" />
            </Link>
            <Link
              href="/groups/new"
              aria-label={t("groups.newGroup")}
              className={`${roundLink} bg-accent text-on-accent`}
            >
              <Plus aria-hidden className="size-6" />
            </Link>
          </div>
        }
      />
      <PageTitle className="mb-4">{t("groups.title")}</PageTitle>
      <GroupList />
    </AppShell>
  );
}

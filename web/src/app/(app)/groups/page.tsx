import { Plus, Settings } from "lucide-react";
import Link from "next/link";
import { GroupList } from "@/components/group/GroupList";
import { AppShell } from "@/components/layout/AppShell";
import { NavBar } from "@/components/ui/NavBar";
import { t } from "@/lib/i18n";

export default function GroupsPage() {
  return (
    <AppShell>
      <NavBar
        title={t("groups.title")}
        voice
        trailing={
          <Link
            href="/settings"
            aria-label={t("groups.settings")}
            className="inline-flex size-11 items-center justify-center rounded-full text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Settings aria-hidden className="size-6" />
          </Link>
        }
      />
      <GroupList />
      <Link
        href="/groups/new"
        aria-label={t("groups.newGroup")}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+24px)] right-[max(1rem,calc(50%-224px))] inline-flex size-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_8px_24px_rgb(0_0_0/0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Plus aria-hidden className="size-7" />
      </Link>
    </AppShell>
  );
}

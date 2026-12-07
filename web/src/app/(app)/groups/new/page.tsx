"use client";

import { useRouter } from "next/navigation";
import { GroupForm } from "@/components/group/GroupForm";
import { AppShell } from "@/components/layout/AppShell";
import { NavBar } from "@/components/ui/NavBar";
import { useCreateGroup } from "@/lib/groups";
import { t } from "@/lib/i18n";

export default function NewGroupPage() {
  const router = useRouter();
  const create = useCreateGroup();
  return (
    <AppShell>
      <NavBar title={t("groups.newTitle")} back={{ href: "/groups" }} voice />
      <div className="pt-2">
        <GroupForm
          submitLabel={t("groups.newSubmit")}
          onSubmit={async (values) => {
            const group = await create.mutateAsync(values);
            router.push(`/groups/${group.id}`);
          }}
        />
      </div>
    </AppShell>
  );
}

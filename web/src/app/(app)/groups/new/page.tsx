"use client";

import { useRouter } from "next/navigation";
import { CreateWizard } from "@/components/create/CreateWizard";
import { useCreateGroup } from "@/lib/groups";

export default function NewGroupPage() {
  const router = useRouter();
  const create = useCreateGroup();
  return (
    <CreateWizard
      onSubmit={async (values) => {
        const group = await create.mutateAsync(values);
        router.replace(`/groups/${group.id}/invite`);
      }}
    />
  );
}

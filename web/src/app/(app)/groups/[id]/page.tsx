"use client";

import { useParams } from "next/navigation";
import { WaitingRoom } from "@/components/group/WaitingRoom";

export default function GroupPage() {
  const { id } = useParams<{ id: string }>();
  return <WaitingRoom groupId={id} />;
}

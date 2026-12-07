import type { Metadata } from "next";
import { JoinScreen } from "@/components/join/JoinScreen";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("common.appName"),
};

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <JoinScreen code={code} />;
}

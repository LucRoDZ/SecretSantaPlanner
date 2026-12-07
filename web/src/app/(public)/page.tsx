import { t } from "@/lib/i18n";

export default function HomePage() {
  return (
    <main className="p-6">
      <h1 className="font-voice text-large-title">{t("common.appName")}</h1>
    </main>
  );
}

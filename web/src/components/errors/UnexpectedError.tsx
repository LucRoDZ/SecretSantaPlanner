"use client";

import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import { ErrorScreen } from "./ErrorScreen";

export function UnexpectedError({ reset }: { reset: () => void }) {
  return (
    <ErrorScreen
      title={t("errorPages.unexpectedTitle")}
      body={t("errorPages.unexpectedBody")}
      action={<Button onClick={reset}>{t("errorPages.retry")}</Button>}
    />
  );
}

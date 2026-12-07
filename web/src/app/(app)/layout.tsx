"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { authUrl } from "@/lib/next-param";
import { useMe } from "@/lib/session";
import { t } from "@/lib/i18n";

/** Pages of the (app) group need a logged-in user; others are sent to /login?next=<here>. */
export default function AppLayout({ children }: { children: ReactNode }) {
  const { data: me, isPending, isError, refetch, isFetching } = useMe();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && me === null) {
      // window.location.search rather than useSearchParams: no Suspense boundary needed.
      router.replace(authUrl("/login", pathname + window.location.search));
    }
  }, [isPending, me, pathname, router]);

  if (isError && !me) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center gap-4 px-5">
        <p role="alert" className="text-body">
          {t("session.loadFailed")}
        </p>
        <Button variant="secondary" loading={isFetching} onClick={() => void refetch()}>
          {t("session.retry")}
        </Button>
      </main>
    );
  }
  if (!me) {
    return <div aria-busy="true" aria-label={t("ui.loading")} className="min-h-dvh" />;
  }
  return <>{children}</>;
}

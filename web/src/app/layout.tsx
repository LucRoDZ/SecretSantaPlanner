import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/public-sans/400.css";
import "@fontsource/public-sans/600.css";
import "@fontsource/young-serif/400.css";
import "@/styles/globals.css";
import { Providers } from "@/components/layout/Providers";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("common.appName"),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="red">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

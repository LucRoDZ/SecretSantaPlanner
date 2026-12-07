import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/public-sans/400.css";
import "@fontsource/public-sans/600.css";
import "@fontsource/young-serif/400.css";
import "@/styles/globals.css";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { Providers } from "@/components/layout/Providers";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t("common.appName"),
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: t("common.appName"), statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="red">
      <body>
        <ServiceWorker />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

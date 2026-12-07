import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/shared/SessionProvider";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getServerI18n } from "@/i18n/server";
import { toLanguageTag } from "@/i18n/config";

// Latin glyphs come from Plus Jakarta Sans (self-hosted by next/font, so no runtime
// request to Google). Chinese glyphs fall through to the system CJK fonts
// (PingFang SC / Microsoft YaHei / Noto Sans CJK) — see tailwind.config.ts.
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t.meta.title,
    description: t.meta.description,
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: t.meta.title,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAFAF8",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getServerI18n();

  return (
    <html lang={toLanguageTag(locale)} className={sans.variable}>
      <body>
        <I18nProvider initialLocale={locale}>
          <SessionProvider>
            <div className="mobile-container min-h-dvh">{children}</div>
          </SessionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

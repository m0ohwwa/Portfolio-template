import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { AppearanceRuntime } from "@/features/appearance/components/AppearanceRuntime";
import { GlobalArrowKeyNavigation } from "@/shared/components/GlobalArrowKeyNavigation";
import { APPEARANCE_INIT_SCRIPT } from "@/features/appearance/settings";
import { getPublicAppearanceSettings } from "@backend/services/appearance";
import { getPublicSiteIdentity } from "@backend/services/portfolio";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const siteIdentity = await getPublicSiteIdentity();

  return {
    title: siteIdentity.title,
    description:
      "Personal developer portfolio of Sovannita Touch — Turning Ideas Into Software (Web & Mobile Apps).",
    icons: siteIdentity.faviconUrl
      ? { icon: siteIdentity.faviconUrl }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialAppearance = await getPublicAppearanceSettings();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        {children}
        <GlobalArrowKeyNavigation />
        <AppearanceRuntime initialSettings={initialAppearance} />
        <Script id="appearance-init" strategy="beforeInteractive">
          {APPEARANCE_INIT_SCRIPT}
        </Script>
      </body>
    </html>
  );
}

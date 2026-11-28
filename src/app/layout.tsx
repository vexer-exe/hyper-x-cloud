import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { getSiteSettings, getThemeSettings } from "@/lib/db";
import { ThemeProvider } from "@/components/ThemeProvider";
import { GlobalBackground } from "@/components/GlobalBackground";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  return {
    title: settings.seo_title || "Hyper X Cloud — Premium Hosting",
    description: settings.seo_description,
    keywords: settings.seo_keywords,
    openGraph: settings.og_image ? { images: [settings.og_image] } : undefined,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialTheme = getThemeSettings();

  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} dark antialiased`}>
      <body className="hx-ambient-bg min-h-screen flex flex-col selection:bg-[var(--primary-color)] selection:text-white relative">
        <GlobalBackground />
        <ThemeProvider initialTheme={initialTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://target-iptv-web.vercel.app"),
  title: {
    default: "Target IPTV Player — Your screen. Your sources.",
    template: "%s | Target IPTV Player",
  },
  description: "A fast, modern IPTV player for live TV, movies and series. Seven-day free trial with yearly and lifetime app activation options.",
  applicationName: "Target IPTV Player",
  keywords: ["Target IPTV Player", "IPTV player", "M3U player", "Xtream player", "Stalker portal player", "live TV player"],
  authors: [{ name: "Target IPTV" }],
  creator: "Target IPTV",
  publisher: "Target IPTV",
  category: "entertainment",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Target IPTV Player",
    title: "Target IPTV Player — Your screen. Your sources.",
    description: "Fast live playback, three channel layouts, movies, series, EPG, profiles and parental controls across your screens.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Target IPTV Player",
    description: "A premium player for the IPTV sources you already own.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#020205",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

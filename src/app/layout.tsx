import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope, Noto_Sans_Telugu, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

import WhatsAppBtn from "@/components/WhatsAppBtn";
import { LanguageProvider } from "@/context/LanguageContext";
import { Analytics } from "@vercel/analytics/next";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz", "SOFT"], variable: "--font-fraunces", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], weight: ["400", "500", "600", "700"], variable: "--font-telugu", display: "swap", preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-devanagari", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Godavari Pickles – Authentic Homemade Pickles",
  description: "Authentic homemade pickles from West Godavari, made with traditional village recipes. Farm-fresh, no preservatives, pan-India delivery.",
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/icon-192.png',
    apple: { url: '/apple-icon.png', sizes: '180x180' },
  },
  keywords: ["Godavari pickles", "homemade pickles", "traditional pickles", "avakaya", "Telugu pickles", "no preservatives"],
  openGraph: {
    title: "Godavari Pickles – Authentic Homemade Pickles",
    description: "Farm-fresh, traditional village-recipe pickles delivered across India.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: '#3b0f14',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable} ${telugu.variable} ${devanagari.variable}`}>
      <body>
        <LanguageProvider>
          {children}
          <WhatsAppBtn />
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}

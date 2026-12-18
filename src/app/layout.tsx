import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionPrimitives";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: SITE_CONFIG.fullTitle,
  description: SITE_CONFIG.tagline,
  openGraph: {
    title: SITE_CONFIG.fullTitle,
    description: SITE_CONFIG.tagline,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#141413",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bodoniModa.variable} ${manrope.variable}`}>
      <body className="antialiased selection:bg-[var(--ink-light)] selection:text-[var(--bg-obsidian)]">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionPrimitives";
import { SITE_CONFIG, SITE_URL } from "@/config/site";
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
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_CONFIG.fullTitle, template: `%s · ${SITE_CONFIG.brandName}` },
  description: SITE_CONFIG.tagline,
  keywords: ["monochrome photography", "black and white portrait photographer", "wedding photographer Lagos", "editorial photography London", "fine art portraits"],
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_CONFIG.fullTitle,
    description: SITE_CONFIG.tagline,
    type: "website",
    siteName: SITE_CONFIG.brandName,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: SITE_CONFIG.fullTitle, description: SITE_CONFIG.tagline },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: SITE_CONFIG.brandName,
  description: SITE_CONFIG.tagline,
  url: SITE_URL,
  email: SITE_CONFIG.email,
  areaServed: "Worldwide",
  address: SITE_CONFIG.location,
  priceRange: "$$",
  sameAs: [`https://instagram.com/${SITE_CONFIG.instagramHandle.replace("@", "")}`],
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }} />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

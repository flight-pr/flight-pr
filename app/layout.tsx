import type { Metadata } from "next";
import { Manrope, Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { jsonLd, organizationSchema, siteDescription } from "@/lib/seo";

const manrope = Manrope({ variable: "--font-sans", subsets: ["latin"] });
const serif = Cormorant_Garamond({ variable: "--font-serif", subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"] });
const brand = Montserrat({ variable: "--font-brand", subsets: ["latin"], weight: ["700"] });
const display = Montserrat({ variable: "--font-display", subsets: ["latin"], weight: ["800"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://flightpr.it"),
  title: { default: "Flight P.R. | Fotografia e Video per Matrimoni ed Eventi", template: "%s | Flight P.R." },
  description: siteDescription,
  openGraph: { title: "Flight P.R. — Le immagini restano", description: "Fotografia, cinema e riprese aeree per storie autentiche.", type: "website", locale: "it_IT", siteName: "Flight P.R.", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Flight P.R. — Le immagini restano" }] },
  twitter: { card: "summary_large_image", title: "Flight P.R. — Le immagini restano", description: "Fotografia, cinema e riprese aeree per storie autentiche.", images: ["/og.png"] },
  icons: { icon: [{ url: "/favicon.ico?v=2", sizes: "any" }, { url: "/favicon.png?v=2", type: "image/png", sizes: "512x512" }], shortcut: "/favicon.ico?v=2", apple: "/favicon.png?v=2" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" data-scroll-behavior="smooth"><body className={`${manrope.variable} ${serif.variable} ${brand.variable} ${display.variable}`}><a className="skip-link" href="#main">Vai al contenuto</a><SiteShell>{children}</SiteShell><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationSchema) }} /></body></html>
  );
}

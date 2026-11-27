import type { Metadata } from "next";
import { SITE_ORIGIN } from "./site-origins";

export const siteDescription = "Agenzia di produzione di contenuti visivi: fotografia, video e riprese aeree con drone, dall’ideazione alla post-produzione per matrimoni, eventi e progetti di comunicazione.";
export const organizationId = `${SITE_ORIGIN}/#organization`;
export function absoluteUrl(path: string) { return new URL(path, `${SITE_ORIGIN}/`).toString(); }

export function pageMetadata({ title, description, path, image = "/og.png" }: { title: string; description: string; path: string; image?: string }): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = `${title} | Flight P.R.`;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", locale: "it_IT", siteName: "Flight P.R.", title: socialTitle, description, url, images: [{ url: absoluteUrl(image), alt: title }] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [absoluteUrl(image)] },
  };
}

export function jsonLd(value: unknown) { return JSON.stringify(value).replace(/</g, "\\u003c"); }
export const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": organizationId, name: "Flight P.R.", legalName: "Flight P.R. di Simone Angelini", address: { "@type": "PostalAddress", streetAddress: "Viale Bruno Pelizzi 163", postalCode: "00173", addressLocality: "Roma", addressCountry: "IT" }, alternateName: "Flight Personal Recording", url: `${SITE_ORIGIN}/`, logo: absoluteUrl("/favicon.webp"), description: siteDescription, email: "info@flightpr.it", telephone: "+393713991692", vatID: "IT18244501005", areaServed: { "@type": "Country", name: "Italia" }, sameAs: ["https://instagram.com/flight_pr"] },
    { "@type": "WebSite", "@id": `${SITE_ORIGIN}/#website`, url: `${SITE_ORIGIN}/`, name: "Flight P.R.", inLanguage: "it-IT", publisher: { "@id": organizationId } },
  ],
};

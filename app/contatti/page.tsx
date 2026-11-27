import type { Metadata } from "next";
import { jsonLd, organizationId, absoluteUrl } from "@/lib/seo";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contatti e preventivi foto e video a Roma",
  description: "Contattate Flight P.R., agenzia di produzione visiva con sede a Roma. Richiedete disponibilità e preventivo per fotografia, video e drone.",
  alternates: { canonical: "/contatti" },
  openGraph: { title: "Parliamo del vostro progetto | Flight P.R.", description: "Scegliete l’occasione, indicate le vostre esigenze e lasciate un recapito. Il team riceverà la richiesta per approfondire il vostro progetto fotografico o video.", url: "/contatti", type: "website", locale: "it_IT", siteName: "Flight P.R.", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Contatta Flight P.R. per fotografia e video" }] },
  twitter: { card: "summary_large_image", title: "Contatti e preventivi | Flight P.R.", description: "Richiedete disponibilità e informazioni per fotografia, video e riprese aeree del vostro progetto.", images: ["/og.png"] },
};

export default function Contact() { return <main id="main" className="contact-page"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@type": "ContactPage", "@id": absoluteUrl("/contatti#page"), url: absoluteUrl("/contatti"), name: "Contatti e preventivi Flight P.R.", inLanguage: "it-IT", about: { "@id": organizationId }, isPartOf: { "@id": absoluteUrl("/#website") } }) }}/><ContactForm/></main>; }

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Eyebrow, Reveal } from "@/components/ui";
import { media } from "@/data/media";
import { HomeOriginalSections } from "./home-original-sections";

export const metadata: Metadata = {
  title: { absolute: "Flight P.R. | Fotografia, video e riprese drone a Roma" },
  description: "Agenzia di produzione visiva con sede a Roma: fotografia, video e riprese drone per matrimoni, feste ed eventi, dall’idea alla post-produzione.",
  alternates: { canonical: "/" },
  openGraph: { title: "Flight P.R. — Fotografia, video e riprese drone", description: "Un team per ideare, realizzare e montare il racconto visivo del vostro progetto. Scoprite i servizi e gli album fotografici.", url: "/", type: "website", locale: "it_IT", siteName: "Flight P.R.", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Flight P.R. — Fotografia e produzione video" }] },
  twitter: { card: "summary_large_image", title: "Flight P.R. — Fotografia, video e riprese drone", description: "Produzione di contenuti visivi per matrimoni, feste ed eventi, dall’ideazione alla post-produzione.", images: ["/og.png"] },
};

export default function Home() {
  return (
    <main id="main">
    <section className="hero home-hero"><div className="home-hero-media"><Image src={media.homeHero} fill preload sizes="100vw" alt="Sposi al taglio della torta durante il ricevimento di matrimonio" /></div><div className="home-hero-shade" aria-hidden="true"/><div className="hero-content"><Reveal><Eyebrow>Flight Personal Recording</Eyebrow><h1>Ci sono momenti<br/>che non tornano.<br/><em>Le immagini restano.</em></h1><p>Fotografia, film e riprese aeree per matrimoni, diciottesimi, compleanni, eventi e conferenze. Ogni storia merita il proprio sguardo.</p><div className="hero-actions"><Link href="/contatti" className="button-primary">Parliamo del vostro evento <ArrowRight/></Link><div className="home-hero-links"><Link href="/matrimoni">Scopri i matrimoni <ArrowRight aria-hidden="true"/></Link></div></div></Reveal></div></section>
      <HomeOriginalSections />
    </main>
  );
}

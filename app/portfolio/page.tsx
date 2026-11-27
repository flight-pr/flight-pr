import type { Metadata } from "next";
import { Suspense } from "react";
import { DecorativeVideo } from "@/components/decorative-video";
import { pageMetadata, jsonLd, absoluteUrl, organizationId } from "@/lib/seo";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { Eyebrow } from "@/components/ui";
import styles from "./portfolio.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Portfolio fotografico: matrimoni, feste e moda",
  description: "Esplora gli album fotografici di Flight P.R.: matrimoni, diciottesimi, compleanni e moda. Scopri ogni progetto attraverso immagini e racconti.",
  path: "/portfolio",
  image: "/media/selezione/portfolio/matrimonio-all-aperto/cover.webp",
});

export default function Portfolio() {
  return <main id="main" className="portfolio-page"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", "@id": absoluteUrl("/portfolio#page"), url: absoluteUrl("/portfolio"), name: "Portfolio fotografico di Flight P.R.", description: "Album fotografici di matrimoni, diciottesimi, compleanni e moda.", inLanguage: "it-IT", publisher: { "@id": organizationId }, isPartOf: { "@id": absoluteUrl("/#website") } }) }}/><header className={`page-header ${styles.hero}`}>
    <DecorativeVideo className={styles.video} src="/media/optimized/portfolio-desktop.mp4" mobileSrc="/media/optimized/portfolio-mobile.mp4" poster="/media/optimized/portfolio-poster.webp" eager/>
    <div className={styles.shade} aria-hidden="true"/>
    <div className={styles.content}><Eyebrow>Portfolio · Album</Eyebrow><h1>Storie.<br /><em>Ognuna diversa.</em></h1><p>Fotografie di matrimoni, diciottesimi, compleanni e moda. Apri un album per conoscere il progetto e sfogliare il racconto, dai ritratti ai momenti condivisi.</p></div>
  </header><section className="portfolio-section" aria-label="Album fotografici"><Suspense fallback={<div className={styles.loading} role="status">Stiamo preparando gli album…</div>}><PortfolioGrid /></Suspense></section></main>;
}

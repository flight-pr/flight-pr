import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AlbumGallery } from "@/components/album-gallery";
import { Eyebrow } from "@/components/ui";
import { publishedProject } from "@/lib/portfolio/server";
import { albumEditorial } from "@/lib/portfolio/editorial";
import { pageMetadata } from "@/lib/seo";
import { SITE_ORIGIN } from "@/lib/site-origins";
import styles from "../portfolio.module.css";
import editorialStyles from "./editorial.module.css";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "50-anniversario") permanentRedirect("/portfolio/50-compleanno");
  const project = await publishedProject(slug);
  if (!project) notFound();
  const editorial = albumEditorial(project);
  return pageMetadata({ title: editorial.seo_title, description: editorial.seo_description, path: `/portfolio/${project.slug}`, image: project.cover });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "50-anniversario") permanentRedirect("/portfolio/50-compleanno");
  const project = await publishedProject(slug);
  if (!project) notFound();
  const editorial = albumEditorial(project);
  const url = `${SITE_ORIGIN}/portfolio/${project.slug}`;
  const absolute = (path: string) => new URL(path, SITE_ORIGIN).href;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageGallery", "@id": `${url}#gallery`, url, name: project.title,
        description: editorial.description, inLanguage: "it-IT", image: absolute(project.cover),
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        hasPart: project.images.map((photo, index) => ({
          "@type": "ImageObject", "@id": `${url}#photo-${index + 1}`,
          contentUrl: absolute(photo.src), name: photo.alt || `${project.title} — fotografia ${index + 1}`,
          ...(photo.alt ? { caption: photo.alt } : {}),
          creator: { "@id": `${SITE_ORIGIN}/#organization` },
          isPartOf: { "@id": `${url}#gallery` },
        })),
      },
      { "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Portfolio", item: `${SITE_ORIGIN}/portfolio` },
        { "@type": "ListItem", position: 3, name: project.title, item: url },
      ] },
    ],
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}/>
      <header className={`page-header ${styles.hero}`}>
        <Image className={styles.image} src={project.cover} fill preload sizes="100vw" alt=""/>
        <div className={styles.shade} aria-hidden="true"/>
        <div className={styles.content}>
          <nav className={editorialStyles.breadcrumb} aria-label="Percorso di navigazione">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/portfolio">Portfolio</Link><span aria-hidden="true">/</span><span aria-current="page">{project.title}</span>
          </nav>
          <Eyebrow>{project.occasion}</Eyebrow>
          <h1>{project.title}</h1>
          <p>{project.images.length} foto · Seleziona una foto per sfogliare l’album.</p>
        </div>
      </header>
      <section className={editorialStyles.story} aria-labelledby="album-story-title">
        <div><Eyebrow>Il progetto</Eyebrow><h2 id="album-story-title">{project.occasion}<br /><em>in fotografie.</em></h2></div>
        <div className={editorialStyles.text}>
          {editorial.description.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {project.occasion.toLocaleLowerCase("it-IT").includes("matrimonio")
            ? <Link className="text-link" href="/matrimoni">Fotografia e film per matrimoni <ArrowRight size={17} aria-hidden="true"/></Link>
            : <Link className="text-link" href="/contatti">Parliamo del tuo progetto <ArrowRight size={17} aria-hidden="true"/></Link>}
        </div>
      </section>
      <AlbumGallery title={project.title} photos={project.images} />
      <section className="simple-cta">
        <h2>Raccontateci il vostro prossimo evento.</h2>
        <Link href="/contatti" className="button-primary">Parliamone <ArrowRight aria-hidden="true" /></Link>
      </section>
    </main>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { PageContent } from "@/lib/site-pages/schema";
import styles from "./site-page.module.css";

export function SitePageContent({ content }: { content: PageContent }) {
  return <div className={styles.page}>
    <header className={styles.hero}><span className={styles.eyebrow}>{content.eyebrow}</span><h1>{content.heading}</h1>{content.intro && <p>{content.intro}</p>}
      {content.hero_image && <Image className={styles.heroImage} src={content.hero_image.src} alt={content.hero_image.alt} width={1600} height={1000} sizes="(max-width: 760px) 100vw, 1100px" preload/>}
    </header>
    {content.sections.map((section, index) => <section key={index} className={styles.section}>
      {"heading" in section && <h2>{section.heading}</h2>}
      {section.type === "text" && <p className={styles.body}>{section.body}</p>}
      {section.type === "image" && <figure><Image src={section.src} alt={section.alt} width={1400} height={900} sizes="(max-width: 760px) 100vw, 1100px"/>{section.caption && <figcaption>{section.caption}</figcaption>}</figure>}
      {section.type === "gallery" && <div className={styles.gallery}>{section.images.map((image, i) => <Image key={i} src={image.src} alt={image.alt} width={800} height={900} sizes="(max-width: 760px) 100vw, 50vw"/>)}</div>}
      {section.type === "services" && <div className={styles.services}>{section.items.map((item, i) => <article key={i}><h3>{item.title}</h3><p className={styles.body}>{item.description}</p></article>)}</div>}
      {section.type === "faq" && section.items.map((item, i) => <details key={i}><summary>{item.question}</summary><p className={styles.body}>{item.answer}</p></details>)}
      {section.type === "cta" && <div className={styles.cta}><p className={styles.body}>{section.body}</p><Link className="nav-cta" href={section.href}>{section.label} <span aria-hidden="true">↗</span></Link></div>}
    </section>)}
  </div>;
}

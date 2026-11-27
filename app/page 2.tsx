import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { Eyebrow, TextLink } from "@/components/ui";
import { services } from "@/data/services";
import styles from "./home.module.css";

const mediaPath = "/media/selezione/home-editoriale";

const stories = [
  {
    title: "Matrimoni",
    label: "Reportage e wedding film",
    file: "matrimoni",
    href: "/matrimoni",
  },
  {
    title: "Feste private",
    label: "Diciottesimi e compleanni",
    file: "feste",
    href: "/portfolio/18-silvia",
  },
  {
    title: "RomaSposa",
    label: "Passerella e backstage",
    file: "romasposa",
    href: "/matrimoni#roma-sposa",
  },
];

const process = [
  { title: "Conosciamoci", copy: "Ascoltiamo chi siete e cosa volete ricordare." },
  { title: "Progettiamo", copy: "Definiamo stile, tempi, location e copertura." },
  { title: "Viviamo il giorno", copy: "Fotografia, film e drone lavorano insieme durante l’evento." },
  { title: "Consegniamo il racconto", copy: "Selezioniamo le immagini, curiamo il colore e montiamo il film." },
];

const results = [
  { value: "25+", label: "Matrimoni" },
  { value: "220+", label: "Feste" },
  { value: "20+", label: "Eventi" },
];

export default function Home() {
  return (
    <main id="main" className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <picture className={styles.heroPhoto}>
          <source media="(max-width: 700px)" srcSet={`${mediaPath}/hero-mobile.webp`} />
          <img src={`${mediaPath}/hero.webp`} width={2200} height={1238} alt="" fetchPriority="high" />
        </picture>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <Eyebrow>Flight Personal Recording · Italia</Eyebrow>
            <h1 id="home-title">Ci sono momenti<br />che non tornano.<br /><em>Le immagini restano.</em></h1>
            <p>Fotografia, film e riprese aeree per matrimoni, feste, eventi e conferenze.</p>
            <div className={styles.actions}>
              <Link className="button-primary" href="/contatti">Parliamo del vostro evento <ArrowRight aria-hidden="true" /></Link>
              <a className={styles.heroLink} href="#storie">Scopri le nostre storie <ArrowDown size={17} aria-hidden="true" /></a>
            </div>
          </div>
          <span className={styles.heroCaption}>Il taglio della torta · Matrimonio in villa</span>
        </div>
      </section>

      <section id="storie" className={styles.stories} aria-labelledby="stories-title">
        <div className={styles.wrap}>
          <header className={styles.sectionHeader}>
            <div>
              <Eyebrow>Dal portfolio</Eyebrow>
              <h2 id="stories-title">Storie da <em>sfogliare.</em></h2>
            </div>
            <TextLink href="/portfolio">Esplora tutti gli album</TextLink>
          </header>
          <div className={styles.storyGrid}>
            {stories.map(({ title, label, file, href }) => (
              <Link href={href} key={file} className={styles.story}>
                <div className={styles.storyImage}>
                  <Image src={`${mediaPath}/${file}.webp`} fill unoptimized alt="" />
                </div>
                <div className={styles.storyText}>
                  <div><span>{label}</span><h3>{title}</h3></div>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="showreel" className={styles.screening} aria-labelledby="showreel-title">
        <div className={styles.wrap}>
          <header className={styles.sectionHeader}>
            <div>
              <Eyebrow>Flight Films</Eyebrow>
              <h2 id="showreel-title">Ogni storia <em>ha un ritmo.</em></h2>
            </div>
            <p>Cerimonie, feste, passerella e riprese aeree nel nostro showreel.</p>
          </header>
          <video className={styles.reel} controls playsInline preload="none"
            poster={`${mediaPath}/reel.webp`} src={`${mediaPath}/showreel.mp4`}
            aria-label="Showreel Flight P.R. senza audio">
            <track kind="captions" src={`${mediaPath}/showreel.it.vtt`} srcLang="it" label="Descrizione delle scene" />
          </video>
        </div>
      </section>

      <section id="servizi" className={styles.services} aria-labelledby="services-title">
        <div className={styles.wrap}>
          <header className={styles.sectionHeader}>
            <div>
              <Eyebrow>I nostri servizi</Eyebrow>
              <h2 id="services-title">Un solo team. <em>Ogni prospettiva.</em></h2>
            </div>
          </header>
          <div className={styles.serviceGrid}>
            {services.map(({ number, title, image, alt, copy }) => (
              <article key={number} id={`service-${number}`} className={styles.service}>
                <div className={styles.serviceImage}>
                  <Image src={image} fill unoptimized alt={alt} />
                </div>
                <div className={styles.serviceCopy}><h3>{title}</h3><p>{copy}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="drone" className={styles.drone} aria-labelledby="drone-title">
        <div className={styles.dronePhoto}>
          <Image src={`${mediaPath}/drone.webp`} fill unoptimized alt="La villa e la piscina illuminate nel buio, viste dall’alto" />
        </div>
        <div className={styles.droneCopy}>
          <Eyebrow>Riprese aeree · ENAC/EASA</Eyebrow>
          <h2 id="drone-title">Il luogo entra <em>nel racconto.</em></h2>
          <p>Riprese aeree con operatori certificati e droni di livello televisivo, secondo standard RAI.</p>
          <TextLink href="/matrimoni#drone" inverse>Scopri le riprese drone</TextLink>
        </div>
      </section>

      <section id="manifesto" className={styles.studio} aria-labelledby="studio-title">
        <div className={styles.wrap}>
          <div className={styles.studioGrid}>
            <header>
              <Eyebrow>Il metodo Flight P.R.</Eyebrow>
              <h2 id="studio-title">Il vostro evento.<br /><em>Mai quello di qualcun altro.</em></h2>
              <p>Siamo un’agenzia di produzione di contenuti visivi. Seguiamo ogni fase del progetto, dall’ideazione alla post-produzione, integrando riprese a terra e riprese aeree con droni, in base alle esigenze di ogni progetto.</p>
            </header>
            <ol className={styles.process} aria-label="Le fasi del progetto">
              {process.map(({ title, copy }) => (
                <li key={title}><h3>{title}</h3><p>{copy}</p></li>
              ))}
            </ol>
          </div>
          <div className={styles.proof} aria-label="I numeri Flight P.R. nel 2025">
            {results.map(({ value, label }) => <div key={label}><strong>{value}</strong><span>{label} · 2025</span></div>)}
          </div>
        </div>
      </section>

      <section className={styles.contact} aria-labelledby="contact-title">
        <Image src={`${mediaPath}/contatti.webp`} fill unoptimized alt="" />
        <div className={styles.contactInner}>
          <Eyebrow>Iniziamo da qui</Eyebrow>
          <h2 id="contact-title">Raccontateci cosa <em>state organizzando.</em></h2>
          <div className={styles.actions}>
            <Link className="button-primary" href="/contatti">Parliamo del vostro evento <ArrowRight aria-hidden="true" /></Link>
            <a className="button-ghost" href="https://wa.me/393713991692"><MessageCircle aria-hidden="true" /> WhatsApp</a>
          </div>
        </div>
      </section>
    </main>
  );
}

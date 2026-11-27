import type { Metadata } from "next";
import { jsonLd, organizationId, absoluteUrl } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Clapperboard, Plane } from "lucide-react";
import { Reveal, TextLink } from "@/components/ui";
import { RomaFilm } from "./roma-film";
import { ChapterScroller } from "./chapter-scroller";
import { WeddingHeroMedia } from "./wedding-hero-media";
import styles from "./weddings.module.css";

export const metadata: Metadata = {
  title: "Fotografia, video e drone per matrimoni a Roma",
  description: "Fotografia di matrimonio, wedding film e riprese drone con Flight P.R., agenzia con sede a Roma. Scoprite gli album e richiedete disponibilità.",
  alternates: { canonical: "/matrimoni" },
  openGraph: { title: "Fotografia e video di matrimonio a Roma | Flight P.R.", description: "Dai preparativi alla festa, un racconto fotografico e video costruito intorno alla vostra giornata. Guardate gli album e parliamo della vostra data.", url: "/matrimoni", type: "website", locale: "it_IT", siteName: "Flight P.R.", images: [{ url: "/media/selezione/matrimoni-editoriale/poster.webp", alt: "Il racconto fotografico e video di un matrimonio Flight P.R." }] },
  twitter: { card: "summary_large_image", title: "Fotografia e film di matrimonio | Flight P.R.", description: "Fotografia, wedding film e riprese aeree per raccontare la vostra giornata, dai preparativi alla festa.", images: ["/media/selezione/matrimoni-editoriale/poster.webp"] },
};

const mediaPath = "/media/selezione/matrimoni-editoriale";

const chapters = [
  { title: "Preparativi", file: "preparativi", alt: "Le fedi sul cuscino prima della cerimonia", note: "Il silenzio prima di tutto: i dettagli, le mani che si sfiorano, l’ultimo respiro prima del grande momento." },
  { title: "Cerimonia", file: "cerimonia", alt: "Gli sposi si baciano sotto l’arco della cerimonia all’aperto", note: "Il sì, gli sguardi, l’emozione degli invitati. Siamo lì, ma senza che ve ne accorgiate." },
  { title: "Ritratto", file: "ritratto", alt: "Gli sposi si guardano davanti alla torta nuziale", note: "Pochi minuti soltanto per voi due, con naturalezza e senza pose forzate." },
  { title: "Ricevimento", file: "ricevimento", alt: "La tavola del ricevimento apparecchiata a bordo piscina", note: "I luoghi, le tavole apparecchiate, la luce che cambia durante la giornata." },
  { title: "Party", file: "party", alt: "Gli sposi ballano sotto le luci del ricevimento", note: "Il ritmo della festa, le risate, fino all’ultimo ballo." },
];

const pillars = [
  { Icon: Camera, title: "Fotografia", text: "Reportage naturale ed editoriale: gesti, luce e persone, senza costruzioni forzate." },
  { Icon: Clapperboard, title: "Film", text: "Atmosfera, voci e movimento diventano un racconto con il ritmo della vostra storia." },
  { Icon: Plane, title: "Drone", text: "Prospettive aeree fluide per raccontare il rapporto tra il giorno e il luogo." },
];

const steps = [
  { title: "Ci conosciamo", text: "Una chiacchierata per capire voi, la giornata e come immaginate il racconto." },
  { title: "Pianifichiamo", text: "Luoghi, tempi e luce: costruiamo insieme la scaletta, lasciando spazio all’imprevisto." },
  { title: "Raccontiamo", text: "Il giorno stesso siamo presenti e discreti, in ogni momento che conta." },
  { title: "Consegniamo", text: "Selezioniamo le fotografie e montiamo il film. Contenuti, modalità e tempi di consegna vengono definiti nella proposta del servizio." },
];

const questions = [
  { question: "Possiamo richiedere fotografia e video insieme?", answer: "Sì. Il progetto può comprendere fotografia, video e riprese aeree oppure i servizi di cui avete bisogno. Nel primo confronto definiamo le priorità, la giornata e i contenuti da realizzare, così la proposta rispecchia le vostre esigenze." },
  { question: "Quali momenti del matrimonio seguite?", answer: "Preparativi, cerimonia, ritratti, ricevimento e festa sono le fasi che raccontiamo in questa pagina. La copertura effettiva, gli orari e l’organizzazione del servizio vengono concordati per il vostro matrimonio." },
  { question: "Che cosa riceveremo e in quali tempi?", answer: "Il lavoro comprende la selezione e la post-produzione delle fotografie e, quando previsto, il montaggio del film. Quantità, formati, modalità di consegna e tempi vengono definiti nella proposta: chiedeteci questi dettagli quando ci raccontate la vostra data." },
  { question: "Le riprese con il drone sono sempre possibili?", answer: "La fattibilità va valutata per la location e la data del servizio. Il volo dipende dalle condizioni operative, dal meteo e dalle limitazioni della zona: la presenza del drone nel progetto non garantisce che possa essere utilizzato in ogni situazione." },
  { question: "Come richiediamo disponibilità e preventivo?", answer: "Indicate nel modulo contatti il matrimonio, la data se già scelta, il luogo e i servizi che vi interessano. Potete segnalarci anche una data ancora da definire. Useremo i recapiti e le preferenze indicati per approfondire il progetto e preparare la proposta." },
];

const ribbon = ["Preparativi", "Cerimonia", "Ritratto", "Ricevimento", "Party"];

function Flourish({ light = false }: { light?: boolean }) {
  return (
    <span className={`${styles.flourish} ${light ? styles.flourishLight : ""}`} aria-hidden="true">
      <i /><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3c1.2 4.2 2.8 5.8 9 9-6.2 3.2-7.8 4.8-9 9-1.2-4.2-2.8-5.8-9-9 6.2-3.2 7.8-4.8 9-9Z" fill="currentColor" /></svg><i />
    </span>
  );
}

export default function Weddings() {
  return (
    <main id="main" className={styles.page}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@type": "Service", "@id": absoluteUrl("/matrimoni#service"), name: "Fotografia, film e riprese aeree per matrimoni", url: absoluteUrl("/matrimoni"), description: "Fotografia di matrimonio, wedding film e riprese aeree, dai preparativi alla festa. Il servizio e le consegne vengono definiti nel preventivo.", serviceType: "Fotografia e video per matrimoni", areaServed: { "@type": "Country", name: "Italia" }, provider: { "@id": organizationId } }) }}/>

      <section className={styles.hero}>
        <WeddingHeroMedia poster={`${mediaPath}/poster.webp`} mobilePoster={`${mediaPath}/poster-mobile.webp`} video={`${mediaPath}/teaser.mp4`} />
        <div className={styles.heroShade} aria-hidden="true" />
        <Reveal className={styles.heroContent}>
          <h1>Un giorno.<br /><em>Una storia irripetibile.</em></h1>
          <Flourish light />
          <p className={styles.heroLine}>Non costruiamo momenti. Li riconosciamo.</p>
          <Link href="/contatti" className={styles.heroCta}>Raccontateci la vostra data <ArrowRight size={16} aria-hidden="true" /></Link>
        </Reveal>
      </section>

      <section className={styles.intro}>
        <Reveal className={styles.introInner}>
          <h2>Presenti in ogni istante.<br /><em>Discreti in ogni immagine.</em></h2>
          <Flourish />
          <p className={styles.lead}>Realizziamo servizi fotografici e film di matrimonio, dai preparativi alla cerimonia, dai ritratti al ricevimento. Foto, video e riprese aeree possono essere integrati nello stesso progetto: insieme definiamo i momenti da seguire e il racconto da costruire.</p>
        </Reveal>
        <ul className={styles.pillars}>
          {pillars.map(({ Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 0.08}>
              <span className={styles.pillarIcon}><Icon size={22} strokeWidth={1.3} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <div className={styles.ribbon} aria-hidden="true">
        <div className={styles.ribbonTrack}>
          {[0, 1, 2].flatMap((n) => ribbon.map((w) => <span key={`${n}-${w}`}>{w}<b>✦</b></span>))}
        </div>
      </div>

      <section className={styles.chapters} aria-labelledby="capitoli-title">
        <Reveal className={styles.chaptersHead}>
          <h2 id="capitoli-title">Cinque capitoli,<br /><em>una sola giornata.</em></h2>
          <Flourish />
        </Reveal>
      </section>
      <ChapterScroller chapters={chapters} mediaPath={mediaPath} />
      <section className={styles.albumRow}>
        <p className={styles.albumLink}>
          <TextLink href="/portfolio/matrimonio-all-aperto">Sfoglia l’album del matrimonio in villa</TextLink>
        </p>
      </section>

      <section id="drone" className={styles.drone}>
        <Image src={`${mediaPath}/drone.webp`} fill sizes="100vw" alt="La villa e la piscina viste dall’alto, tra gli alberi" />
        <div className={styles.droneShade} aria-hidden="true" />
        <Reveal className={styles.droneCopy}>
          <h2>Il luogo diventa<br /><em>parte del racconto.</em></h2>
          <Flourish light />
          <p>Le riprese aeree raccontano la location, il paesaggio e il rapporto fra le persone e il luogo. Valutiamo l’impiego del drone in base alla zona, alle condizioni meteo e alla fattibilità operativa, integrandolo con le riprese a terra.</p>
        </Reveal>
      </section>

      <section className={styles.process} aria-labelledby="metodo-title">
        <Reveal className={`${styles.chaptersHead} ${styles.processHead}`}>
          <h2 id="metodo-title">Dal primo incontro<br /><em>all’ultimo fotogramma.</em></h2>
          <Flourish />
        </Reveal>
        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.07}>
              <span className={styles.stepNo} aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section id="roma-sposa" className={styles.romaSposa} aria-labelledby="roma-sposa-title">
        <span className={styles.romaWord} aria-hidden="true">ROMASPOSA</span>
        <Reveal className={styles.romaHead}>
          <h2 id="roma-sposa-title">RomaSposa<br /><em>Da dietro le quinte.</em></h2>
        </Reveal>
        <div className={styles.romaStage}>
          <figure className={styles.romaStill}>
            <div><Image src="/media/selezione/roma-sposa/backstage.webp" fill sizes="300px" alt="Una modella durante gli ultimi ritocchi all’acconciatura" /></div>
            <figcaption>Backstage</figcaption>
          </figure>
          <div className={styles.romaFilmWrap}>
            <RomaFilm />
          </div>
          <figure className={styles.romaStill}>
            <div><Image src="/media/selezione/roma-sposa/finale.webp" fill sizes="300px" alt="Le modelle in abiti da sposa salutano sulla passerella" /></div>
            <figcaption>Finale di sfilata</figcaption>
          </figure>
        </div>
        <Reveal className={styles.romaFoot}>
          <p>Il lavoro del backstage, gli abiti in movimento e l’ultimo saluto in passerella. Un racconto fotografico e video dedicato alla moda sposa.</p>
          <TextLink href="/portfolio/couture-sposa">Sfoglia l’album Couture sposa</TextLink>
        </Reveal>
      </section>

      <section className={styles.faq} aria-labelledby="domande-title">
        <Reveal className={styles.chaptersHead}>
          <h2 id="domande-title">Prima della vostra data,<br /><em>qualche risposta.</em></h2>
          <Flourish />
        </Reveal>
        <div className={styles.questions}>
          {questions.map(({ question, answer }) => <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>)}
        </div>
        <p className={styles.faqContact}><TextLink href="/contatti">Chiedete disponibilità per il vostro matrimonio</TextLink></p>
      </section>

      <section className={styles.cta}>
        <Image src={`${mediaPath}/ritratto.webp`} fill sizes="100vw" alt="" />
        <div className={styles.ctaShade} aria-hidden="true" />
        <Reveal className={styles.ctaInner}>
          <h2>Ogni storia ha<br /><em>il proprio ritmo.</em></h2>
          <Flourish light />
          <Link href="/contatti" className={styles.heroCta}>Parliamo della vostra <ArrowRight size={16} aria-hidden="true" /></Link>
        </Reveal>
      </section>
    </main>
  );
}

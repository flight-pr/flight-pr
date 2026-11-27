import Image from "next/image";
import { AnimatedCounter } from "@/components/animated-counter";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Eyebrow, TextLink } from "@/components/ui";
import styles from "./home.module.css";

const mediaPath = "/media/selezione/home-editoriale";

const process = [
  { title: "Conosciamoci", copy: "Ascoltiamo chi siete e cosa volete ricordare." },
  { title: "Progettiamo", copy: "Definiamo stile, tempi, location e copertura." },
  { title: "Viviamo il giorno", copy: "Fotografia, film e drone lavorano insieme durante l’evento." },
  { title: "Consegniamo il racconto", copy: "Selezioniamo le immagini, curiamo il colore e montiamo il film." },
];

const results = [
  { value: 25, label: "Matrimoni" },
  { value: 220, label: "Feste" },
  { value: 20, label: "Eventi" },
];

export function HomeEditorialSections() {
  return (
    <div className={styles.home}>
      <section id="drone-editoriale" className={styles.drone} aria-labelledby="drone-title">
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

      <section id="metodo-editoriale" className={styles.studio} aria-labelledby="studio-title">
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
            {results.map(({ value, label }) => <div key={label}><AnimatedCounter value={value}/><span>{label} · 2025</span></div>)}
          </div>
        </div>
      </section>

      <section id="contatti-editoriali" className={styles.contact} aria-labelledby="contact-title">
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
    </div>
  );
}

import { Camera, Clapperboard, PartyPopper, Plane } from "lucide-react";
import { Eyebrow, Reveal } from "@/components/ui";
import { services } from "@/data/services";
import styles from "./home-services.module.css";

const icons = { Fotografia: Camera, Video: Clapperboard, Drone: Plane, Eventi: PartyPopper } as const;

export function HomeServices() {
  return (
    <section id="servizi" className={styles.section} aria-labelledby="servizi-title">
      <div className={styles.wrap}>
        <header className={styles.head}>
          <Reveal>
            <Eyebrow>I nostri servizi</Eyebrow>
            <h2 id="servizi-title">Un solo team.<br /><em>Ogni prospettiva.</em></h2>
          </Reveal>
          <Reveal as="p" className={styles.lead} delay={0.12}>Siamo un’agenzia di produzione visiva con sede a Roma. Realizziamo fotografie, video e riprese aeree per matrimoni, feste, eventi e progetti aziendali. Dall’idea alla selezione delle foto e al montaggio, definiamo insieme i contenuti da realizzare.</Reveal>
        </header>

        <ul className={styles.list}>
          {services.map(({ number, title, copy }, index) => {
            const Icon = icons[title as keyof typeof icons] ?? Camera;
            return (
              <Reveal as="li" key={number} className={styles.item} delay={index * 0.1}>
                <span className={styles.icon} aria-hidden="true"><Icon size={30} strokeWidth={1.4} /></span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

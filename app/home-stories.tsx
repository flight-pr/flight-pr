import { Eyebrow, Reveal, TextLink } from "@/components/ui";
import { StoriesPanels } from "./home-stories-panels";
import styles from "./home-stories.module.css";

const mediaPath = "/media/selezione/home-editoriale";

const stories = [
  { title: "Matrimoni", label: "Reportage e wedding film", src: `${mediaPath}/matrimoni-bouquet.webp`, href: "/matrimoni", cta: "Scopri i matrimoni" },
  { title: "Feste private", label: "Diciottesimi e compleanni", src: `${mediaPath}/viola-ritratto.webp`, href: "/portfolio/18-viola", cta: "Sfoglia l’album" },
  { title: "RomaSposa", label: "Passerella e backstage", src: `${mediaPath}/romasposa-biglietto.webp`, href: "/matrimoni#roma-sposa", cta: "Guarda il backstage", position: "50% 0%" },
];

export function HomeStoriesSection() {
  return (
    <section id="storie" className={styles.section} aria-labelledby="stories-title">
      <div className={styles.wrap}>
        <header className={styles.head}>
          <Reveal>
            <Eyebrow>Dal portfolio</Eyebrow>
            <h2 id="stories-title">Storie da <em>sfogliare.</em></h2>
          </Reveal>
          <Reveal className={styles.all} delay={0.12}><TextLink href="/portfolio" inverse>Esplora tutti gli album</TextLink></Reveal>
        </header>

        <StoriesPanels stories={stories} />
      </div>
    </section>
  );
}

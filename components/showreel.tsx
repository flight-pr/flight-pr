import { media } from "@/data/media";
import { Reveal } from "./ui";
import { DecorativeVideo } from "./decorative-video";
import styles from "./showreel.module.css";

export function Showreel() {
  return (
    <section id="showreel" className={`showreel ${styles.section}`}>
      <DecorativeVideo className={styles.video} src={media.showreelVideo} mobileSrc={media.showreelMobileVideo} poster={media.showreelPoster} />
      <div className={`hero-overlay ${styles.shade}`} />
      <Reveal className={`showreel-content ${styles.content}`}>
        <h2>Ogni storia ha un ritmo.<br /><em>Il vostro si sente.</em></h2>
      </Reveal>
    </section>
  );
}

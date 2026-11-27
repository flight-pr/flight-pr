import Image from "next/image";
import { AnimatedCounter } from "@/components/animated-counter";
import { HomeStoriesSection } from "./home-stories";
import { Plane } from "lucide-react";
import { media } from "@/data/media";
import { HomeServices } from "./home-services";
import { Showreel } from "@/components/showreel";
import { Eyebrow, Reveal } from "@/components/ui";

export function HomeOriginalSections() {
  return (
    <>
      <section id="manifesto" className="section manifesto">
        <Reveal className="manifesto-copy">
          <Eyebrow>Il vostro giorno, il nostro sguardo</Eyebrow>
          <h2>Ogni storia merita<br />il proprio <em>film.</em></h2>
          <p>Siamo un’agenzia di produzione di contenuti visivi. Seguiamo ogni fase del progetto, dall’ideazione alla post-produzione, integrando riprese a terra e riprese aeree con droni, in base alle esigenze di ogni progetto.</p>
        </Reveal>
        <Reveal className="manifesto-image" delay={0.15} distance={0}>
          <Image src={media.manifesto} fill sizes="(max-width: 768px) 100vw, 42vw" alt="Sposi si guardano, la sposa tiene una rosa rossa" />
        </Reveal>
        <div className="flight-line" aria-hidden="true" />
      </section>

      <HomeStoriesSection />
      <Showreel />

      <HomeServices />


      <section id="numeri" className="numbers" aria-label="Matrimoni, feste ed eventi seguiti da Flight P.R. nel 2025">
        {([{ value: 25, label: "Matrimoni" }, { value: 220, label: "Feste" }, { value: 20, label: "Eventi" }]).map(({ value, label }, index) => (
          <Reveal key={label} delay={index * 0.12}><AnimatedCounter value={value}/><span>{label} · 2025</span></Reveal>
        ))}
      </section>


      <section id="drone" className="drone">
        <Image src={media.homeDroneBanner} fill sizes="100vw" alt="La villa del ricevimento vista dall’alto di notte" />
        <div className="hero-overlay" />
        <Reveal className="drone-copy">
          <Eyebrow><Plane aria-hidden="true" /> Drone · riprese aeree</Eyebrow>
          <h2>Un’altra prospettiva<br /><em>sulla vostra storia.</em></h2>
          <p>Integriamo riprese a terra e prospettive aeree per raccontare la location e il paesaggio. Le riprese con il drone vengono valutate in base al progetto, al luogo e alle condizioni operative.</p>
        </Reveal>
      </section>


    </>
  );
}

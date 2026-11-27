"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui";
import { useState } from "react";
import styles from "./home-stories.module.css";

export type Story = { title: string; label: string; src: string; href: string; cta: string; position?: string };

/** Open story changes every 5 s (the bar's CSS animation drives the timing); hovering or focusing pauses it. */
export function StoriesPanels({ stories }: { stories: Story[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const select = (index: number) => { setActive(index); setRound((r) => r + 1); };
  const advance = () => select((active + 1) % stories.length);

  return (
    <>
      <ul className={styles.panels} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {stories.map(({ title, label, src, href, cta, position }, index) => (
          <Reveal as="li" key={href} className={styles.panel} delay={index * 0.12} data-active={index === active} onMouseEnter={() => select(index)} onFocus={() => { setPaused(true); if (index !== active) select(index); }} onBlur={() => setPaused(false)}>
            <Link href={href} aria-label={`${title}: ${cta}`}>
              <Image src={src} fill unoptimized sizes="(max-width: 900px) 100vw, 55vw" alt="" style={{ objectPosition: position }} />
              <span className={styles.shade} aria-hidden="true" />
              <span className={styles.body}>
                <span className={styles.title}>{title}</span>
                <span className={styles.more}>
                  <span className={styles.label}>{label}</span>
                  <span className={styles.cta}>{cta} <ArrowUpRight size={16} aria-hidden="true" /></span>
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
      <div className={styles.timeline} data-paused={paused} role="group" aria-label="Scorrimento automatico delle storie">
        {stories.map(({ title }, index) => (
          <button key={title} type="button" className={styles.segment} aria-label={`Mostra ${title}`} aria-current={index === active} onClick={() => select(index)}>
            <span key={index === active ? `on-${round}` : "off"} className={`${styles.fill} ${index === active ? styles.running : ""}`} onAnimationEnd={index === active ? advance : undefined} />
          </button>
        ))}
      </div>
    </>
  );
}

"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowDown, ArrowUp } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./weddings.module.css";

type Chapter = { title: string; file: string; alt: string; note: string };

export function ChapterScroller({ chapters, mediaPath }: { chapters: Chapter[]; mediaPath: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(chapters.length - 1, Math.max(0, Math.floor(p * chapters.length)));
    setActive((current) => (current === next ? current : next));
  });

  function goTo(index: number) {
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (index >= chapters.length) {
      document.getElementById("drone")?.scrollIntoView({ behavior });
      return;
    }
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const n = chapters.length;
    const y = index <= 0 ? top : top + ((index + 0.5) / n) * (n - 1) * window.innerHeight;
    window.scrollTo({ top: y, behavior });
  }

  return (
    <div ref={track} className={styles.track} style={{ height: `${chapters.length * 100}svh` }}>
      <div className={styles.stage}>
        <div className={styles.chapter}>
          <div className={styles.arch}>
            {chapters.map(({ file, alt }, i) => (
              <Image key={file} src={`${mediaPath}/${file}.webp`} fill unoptimized priority={i === 0}
                sizes="(max-width: 800px) 90vw, 460px" alt={alt} data-active={i === active}
                aria-hidden={i !== active} />
            ))}
          </div>
          <div className={styles.chapterText} aria-live="polite">
            {chapters.map(({ title, note }, i) => (
              <div key={title} className={styles.chapterItem} data-active={i === active} aria-hidden={i !== active}>
                <span className={styles.numeral} aria-hidden="true">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{note}</p>
              </div>
            ))}
          </div>
        </div>
        <nav className={styles.controls} aria-label="Navigazione dei capitoli">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Capitolo precedente"><ArrowUp size={18} aria-hidden="true" /></button>
          <ol>
            {chapters.map(({ title }, i) => (
              <li key={title}><button type="button" data-active={i === active} onClick={() => goTo(i)} aria-label={`Vai a ${title}`} aria-current={i === active} /></li>
            ))}
          </ol>
          <button type="button" onClick={() => goTo(active + 1)} aria-label={active === chapters.length - 1 ? "Vai alla sezione successiva" : "Capitolo successivo"}><ArrowDown size={18} aria-hidden="true" /></button>
          <a href="#drone" className={styles.skip}>Salta</a>
        </nav>
      </div>
    </div>
  );
}

"use client";

import { useState, useSyncExternalStore } from "react";
import styles from "./weddings.module.css";

const motionQuery = "(prefers-reduced-motion: no-preference)";

function subscribeToMotionPreference(notify: () => void) {
  const media = window.matchMedia(motionQuery);
  const connection = (navigator as Navigator & { connection?: EventTarget }).connection;
  media.addEventListener("change", notify);
  connection?.addEventListener("change", notify);
  return () => { media.removeEventListener("change", notify); connection?.removeEventListener("change", notify); };
}

function allowsMotion() {
  return window.matchMedia(motionQuery).matches && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
}

function preferStaticOnServer() {
  return false;
}

function WeddingFilm({ src }: { src: string }) {
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <video className={styles.heroFilm} data-ready={hasFrame && !failed}
      src={src} autoPlay loop muted playsInline preload="metadata" aria-hidden="true"
      onPlaying={() => setHasFrame(true)} onError={() => setFailed(true)} />
  );
}

export function useAllowsMotion() {
  return useSyncExternalStore(subscribeToMotionPreference, allowsMotion, preferStaticOnServer);
}

export function WeddingHeroMedia({ poster, mobilePoster, video }: {
  poster: string;
  mobilePoster: string;
  video: string;
}) {
  const playFilm = useSyncExternalStore(subscribeToMotionPreference, allowsMotion, preferStaticOnServer);

  return (
    <>
      <picture className={styles.heroPoster}>
        <source media="(max-width: 700px)" srcSet={mobilePoster} />
        <img src={poster} alt="" width={1920} height={1080} fetchPriority="high" />
      </picture>
      {playFilm && <WeddingFilm src={video} />}
    </>
  );
}

"use client";

import { DecorativeVideo } from "@/components/decorative-video";
import styles from "./weddings.module.css";

export function RomaFilm() {
  return (
    <DecorativeVideo className={styles.romaFilm} src="/media/selezione/roma-sposa/passerella.mp4"
      poster="/media/selezione/roma-sposa/video-poster.webp" label="Video di RomaSposa, passerella senza audio"
      track="/media/selezione/roma-sposa/passerella.it.vtt" />
  );
}

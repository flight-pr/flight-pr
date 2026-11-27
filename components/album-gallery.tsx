"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { AlbumPhoto } from "@/data/projects";
import styles from "@/app/portfolio/[slug]/album.module.css";

type Props = { title: string; photos: AlbumPhoto[] };

export function AlbumGallery({ title, photos }: Props) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];

  function openPhoto(nextIndex: number, button: HTMLButtonElement) {
    opener.current = button;
    setIndex(nextIndex);
    dialog.current?.showModal();
  }

  function move(step: number) {
    setIndex((current) => (current + step + photos.length) % photos.length);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function handleSwipe(event: TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const distance = end.clientX - start.x;
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(end.clientY - start.y)) {
      move(distance < 0 ? 1 : -1);
    }
  }

  return (
    <section className={styles.album} aria-label={`Fotografie di ${title}`}>
      <div className={styles.gallery}>
        {photos.map((item, position) => (
          <button className={styles.photo} key={item.src} type="button" aria-haspopup="dialog"
            aria-label={`Ingrandisci: ${item.alt}`}
            onClick={(event) => openPhoto(position, event.currentTarget)}>
            <Image src={item.src} fill sizes="(max-width: 600px) 48vw, (max-width: 1000px) 46vw, 30vw" alt={item.alt} />
            <Maximize2 className={styles.zoom} size={18} aria-hidden="true" />
          </button>
        ))}
      </div>

      <dialog ref={dialog} className={styles.dialog} aria-label={`Album fotografico: ${title}`}
        onClose={() => opener.current?.focus()} onKeyDown={handleKey}>
        <div className={styles.topBar}>
          <span>{title}</span>
          <button type="button" aria-label="Chiudi album" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
        </div>
        <figure className={styles.slide}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={handleSwipe}>
          <div className={styles.fullPhoto}>
            <Image key={photo.src} src={photo.src} fill sizes="(max-width: 900px) 100vw, 90vw" alt={photo.alt} />
          </div>
          <figcaption aria-live="polite" aria-atomic="true">
            <span>{index + 1} / {photos.length}</span>
            <span>{photo.alt}</span>
          </figcaption>
        </figure>
        <div className={styles.controls}>
          <button type="button" onClick={() => move(-1)} aria-label="Foto precedente"><ArrowLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} aria-label="Foto successiva"><ArrowRight aria-hidden="true" /></button>
        </div>
      </dialog>
    </section>
  );
}

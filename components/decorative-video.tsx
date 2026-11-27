"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

type Props = {
  src: string;
  mobileSrc?: string;
  poster: string;
  mobilePoster?: string;
  className?: string;
  eager?: boolean;
  label?: string;
  track?: string;
};

/** The server renders a useful poster; decorative playback is progressive. */
export function DecorativeVideo({ src, mobileSrc, poster, mobilePoster, className, eager = false, label, track }: Props) {
  if (eager) preload(poster, { as: "image", fetchPriority: "high" });
  const element = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string>();

  useEffect(() => {
    const video = element.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 700px)");
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    let near = eager;
    let visible = eager;
    const update = () => {
      video.poster = mobile.matches && mobilePoster ? mobilePoster : poster;
      const permitted = !motion.matches && !connection?.saveData;
      if (permitted && near) setSource(mobile.matches && mobileSrc ? mobileSrc : src);
      else if (!permitted) setSource(undefined);
      if (!permitted || !visible || document.hidden) video.pause();
      else if (video.currentSrc) void video.play().catch(() => { /* Poster remains if autoplay is unavailable. */ });
    };
    const preloadObserver = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      update();
    }, { rootMargin: eager ? "0px" : "180px" });
    const playbackObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    preloadObserver.observe(video);
    playbackObserver.observe(video);
    motion.addEventListener("change", update);
    mobile.addEventListener("change", update);
    connection?.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      preloadObserver.disconnect(); playbackObserver.disconnect();
      motion.removeEventListener("change", update); mobile.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      video.pause();
    };
  }, [src, mobileSrc, poster, mobilePoster, eager]);

  return <video ref={element} className={className} src={source} poster={poster}
    autoPlay={Boolean(source)} muted loop playsInline preload="none" aria-hidden={label ? undefined : true}
    aria-label={label} tabIndex={-1} onPlay={() => {
      const video = element.current;
      if (!video) return;
      const box = video.getBoundingClientRect();
      if (document.hidden || box.bottom <= 0 || box.top >= window.innerHeight) video.pause();
    }}>
    {track && <track kind="captions" src={track} srcLang="it" label="Descrizione delle scene" />}
  </video>;
}

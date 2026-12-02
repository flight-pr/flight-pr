"use client";
import { useEffect, useState } from "react";
import styles from "./code-proposal.module.css";

export function CodeProposalFrame({ slug, title, digest }: { slug: string; title: string; digest: string }) {
  const [ready, setReady] = useState(false), [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function preload() {
      if (["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) { setReady(true); return; }
      // Same-origin parent requests carry Vercel authentication. The opaque canvas
      // then uses these immutable cached resources without receiving any credentials.
      const response = await fetch("/proposal-preload.json", { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("Manifest asset non disponibile: ricostruire la preview.");
      const manifest: string[] = await response.json();
      const assets = manifest.filter(path => /^\/_next\/static\/[a-zA-Z0-9/_.-]+$/.test(path) || path.startsWith(`/media/proposals/${slug}/`));
      let index = 0;
      await Promise.all(Array.from({ length: 6 }, async () => {
        while (index < assets.length) {
          const url = assets[index++];
          const result = await fetch(url, { cache: "force-cache", credentials: "same-origin", signal: controller.signal });
          if (!result.ok) throw new Error("Impossibile caricare gli asset protetti della proposta.");
          await result.arrayBuffer();
        }
      }));
      setReady(true);
    }
    preload().catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Caricamento non riuscito."); });
    return () => controller.abort();
  }, [slug]);
  return <main id="main" className={styles.frame} data-flight-proposal={slug} data-proposal-digest={digest}><header className={styles.banner}><strong>Proposta Flight P.R.</strong><span>Anteprima dimostrativa · Nessuna richiesta viene inviata</span></header><iframe title={title} hidden={!ready} src={ready ? `/proposal-canvas/${slug}` : undefined} sandbox="allow-scripts" referrerPolicy="no-referrer" />{!ready && <p role="status">{error || "Caricamento dell’anteprima protetta…"}</p>}</main>;
}

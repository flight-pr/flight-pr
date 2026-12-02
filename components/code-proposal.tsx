"use client";
import styles from "./code-proposal.module.css";

export function CodeProposalFrame({ slug, title, digest }: { slug: string; title: string; digest: string }) {
  return <main id="main" className={styles.frame} data-flight-proposal={slug} data-proposal-digest={digest}><header className={styles.banner}><strong>Proposta Flight P.R.</strong><span>Anteprima dimostrativa · Nessuna richiesta viene inviata</span></header><iframe title={title} src={`/proposal-canvas/${slug}`} sandbox="allow-scripts" referrerPolicy="no-referrer" /></main>;
}

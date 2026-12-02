"use client";
import { useState } from "react";
import { proposalComponents } from "@/app/code-proposals.generated";
import styles from "./code-proposal.module.css";

export function CodeProposalCanvas({ slug }: { slug: string }) {
  const Component = proposalComponents[slug]; const [notice, setNotice] = useState("");
  if (!Component) return <p>Proposta non disponibile.</p>;
  return <div data-proposal-content="" data-flight-proposal-canvas={slug} onSubmitCapture={(event) => { event.preventDefault(); setNotice("Funzione dimostrativa: nessuna richiesta è stata inviata."); }} onClickCapture={(event) => {
    const anchor = (event.target as Element).closest?.("a"); if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    if (href.startsWith("#")) return;
    event.preventDefault(); setNotice("Link dimostrativo: la proposta non apre servizi esterni.");
  }}><Component/>{notice && <div role="status" className={styles.notice}>{notice}<button onClick={() => setNotice("")} aria-label="Chiudi avviso">×</button></div>}</div>;
}

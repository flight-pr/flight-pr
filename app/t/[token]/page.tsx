import type { Metadata } from "next";
import { ArrowDownToLine, Clock3, LockKeyhole, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { media } from "@/data/media";
import { publicTransfer } from "@/lib/intranet/r2";
import { formatBytes } from "@/lib/intranet/types";
import styles from "./transfer.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Flight Transfer", robots: { index: false, follow: false }, alternates: { canonical: null }, referrer: "no-referrer" };

function extensionOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1, dot + 5).toUpperCase() : "FILE";
}

export default async function TransferPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let transfer; let unavailable = false;
  try { transfer = await publicTransfer(token); } catch { unavailable = true; }
  const canZip = Boolean(transfer && transfer.transfer_files.length > 1);
  const totalSize = transfer ? transfer.transfer_files.reduce((sum, f) => sum + f.size, 0) : 0;

  return (
    <main id="main" className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true">
        <Image src={media.homeDroneBanner} alt="" fill unoptimized sizes="100vw" priority />
      </div>

      <header className={styles.top}>
        <Link href="/" className={styles.brand} aria-label="Flight P.R.">
          <Image src={media.logo} width={58} height={44} unoptimized alt="" />
          <span>FLIGHT P.R.</span>
        </Link>
        <span className={styles.badge}><LockKeyhole size={13} aria-hidden="true" /> Flight Transfer</span>
      </header>

      {transfer ? (
        <section className={styles.layout}>
          <div className={styles.story}>
            <p className={styles.eyebrow}><span />La tua consegna</p>
            <h1>Le vostre immagini<br /><em>sono atterrate.</em></h1>
            <p className={styles.title}>{transfer.title}</p>
            {transfer.message && <blockquote className={styles.message}>{transfer.message}</blockquote>}
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <strong>{transfer.transfer_files.length} file</strong>
              <span>{formatBytes(totalSize)}</span>
            </div>
            <ul className={styles.files}>
              {transfer.transfer_files.map((file) => (
                <li key={file.id}>
                  <a href={`/api/transfers/${token}/${file.id}`} rel="noreferrer" download>
                    <span className={styles.ext} aria-hidden="true">{extensionOf(file.name)}</span>
                    <span className={styles.fileInfo}>
                      <strong>{file.name}</strong>
                      <small>{formatBytes(file.size)}</small>
                    </span>
                    <span className={styles.get}>
                      <ArrowDownToLine size={17} aria-hidden="true" />
                      <span>Scarica</span>
                      <span className={styles.srOnly}> {file.name}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {canZip && (
              <a href={`/api/transfers/${token}/zip`} rel="noreferrer" download className={styles.all}>
                <ArrowDownToLine size={17} aria-hidden="true" /> Scarica tutto (.zip)
              </a>
            )}
            <div className={styles.expiry}>
              <Clock3 size={15} aria-hidden="true" />
              <span>Disponibile fino al {new Date(transfer.expires_at).toLocaleString("it-IT", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Rome" })}</span>
            </div>
            <p className={styles.hint}>Seleziona un file per scaricarlo. Conserva i tuoi contenuti prima della scadenza: chi possiede il link può scaricare i file.</p>
          </div>
        </section>
      ) : (
        <section className={styles.empty}>
          <span className={styles.emptyIcon}><LockKeyhole size={26} aria-hidden="true" /></span>
          <h1>{unavailable ? "Torniamo tra poco." : <>Questo racconto<br /><em>ha preso il volo.</em></>}</h1>
          <p>{unavailable ? "Il servizio è temporaneamente non disponibile. Riprova tra qualche minuto." : "Il link è scaduto, è stato revocato o non è valido. Contatta il team Flight P.R. per un nuovo invio."}</p>
          <a href="mailto:info@flightpr.it" className={styles.cta}><Mail size={16} aria-hidden="true" /> Contatta il team</a>
        </section>
      )}

      <footer className={styles.foot}>
        <span>© {new Date().getFullYear()} Flight P.R. · Flight Personal Recording</span>
        <Link href="/privacy">Privacy</Link>
      </footer>
    </main>
  );
}

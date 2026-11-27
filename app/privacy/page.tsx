import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Informativa privacy",
  description: "Come Flight P.R. tratta i dati delle richieste di contatto, della navigazione e degli accessi riservati. Recapiti e diritti degli interessati.",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
  openGraph: { title: "Informativa privacy | Flight P.R.", description: "Dati trattati, finalità, conservazione e contatti per esercitare i vostri diritti.", url: "/privacy", type: "website" },
  twitter: { card: "summary", title: "Informativa privacy | Flight P.R.", description: "Informazioni sul trattamento dei dati e sui vostri diritti." },
};

export default function Privacy() {
  return <main id="main" className="legal">
    <p className="eyebrow"><span/>Informazioni sui dati personali</p>
    <h1>Informativa privacy</h1>
    <p>Questa informativa descrive il trattamento dei dati attraverso il sito Flight P.R., il modulo contatti e gli strumenti riservati collegati. Aggiornamento: 27 novembre 2026.</p>

    <h2>Chi gestisce i dati e come contattarci</h2>
    <p>Il titolare del trattamento è Flight P.R. di Simone Angelini, con sede in Viale Bruno Pelizzi 163, 00173 Roma, P.IVA 18244501005. Per domande o richieste sui vostri dati scrivete a <a href="mailto:info@flightpr.it">info@flightpr.it</a> oppure contattate il numero <a href="tel:+393713991692">+39 371 399 1692</a>.</p>

    <h2>Richieste di informazioni e preventivi</h2>
    <p>Il modulo raccoglie nome, cognome, telefono e, se forniti, email e azienda. Per comprendere il progetto potete indicare occasione, data o disponibilità a definirla, luogo, servizi richiesti e un messaggio. Potete scegliere il canale e la fascia preferiti per essere ricontattati. Evitate di inserire informazioni sensibili o dati di altre persone che non siano necessari alla richiesta.</p>
    <p>Utilizziamo questi dati per rispondere, verificare le esigenze e preparare la proposta del servizio: la base è la gestione delle misure precontrattuali richieste dall’interessato. Il numero di telefono e i campi obbligatori consentono di ricevere e gestire la richiesta; i campi facoltativi aggiungono informazioni utili. Non utilizziamo il modulo per iscrivere automaticamente a newsletter o campagne pubblicitarie.</p>
    <p>Prima dell’invio chiediamo conferma della lettura di questa informativa e registriamo la ricezione della richiesta. I dati vengono salvati nel database del sito e consultati dal personale autorizzato nell’area riservata. Il riepilogo compilato resta nello stato della pagina fino all’invio o alla chiusura: non è salvato dal modulo nel local storage del browser.</p>

    <h2>Navigazione e sicurezza</h2>
    <p>La fornitura del sito comporta il trattamento di dati tecnici di connessione, come indirizzo IP, richieste alle risorse, informazioni del browser e registrazioni del server. Questi dati servono a distribuire i contenuti, prevenire abusi e mantenere il servizio sicuro, sulla base del legittimo interesse al funzionamento e alla protezione del sito.</p>
    <p>Il modulo applica controlli contro invii automatici e richieste ripetute. Il controllo di frequenza usa un identificativo derivato crittograficamente dall’indirizzo di connessione, senza salvare l’IP in chiaro nella tabella delle richieste. Questi identificativi di controllo sono distinti dai dati del messaggio.</p>

    <h2>Area riservata e trasferimento di file</h2>
    <p>Per il personale autorizzato, il sistema tratta dati di account, sessione e operazioni necessarie a gestire l’attività. I collegamenti di trasferimento possono consentire di scaricare i file condivisi fino alla scadenza o alla revoca del collegamento. L’accesso ai dati delle richieste non è pubblico. Le informazioni relative a uno specifico incarico e ai contenuti fotografici o video sono definite anche nel rapporto con il cliente.</p>

    <h2>Fornitori e servizi collegati</h2>
    <p>Per ospitare il sito e gestire database, autenticazione e file sono utilizzati fornitori tecnici: l’infrastruttura comprende Vercel, Supabase e servizi di archiviazione e distribuzione Cloudflare. I fornitori trattano i dati necessari all’erogazione dei rispettivi servizi. È possibile chiedere informazioni aggiornate sui destinatari, sul luogo del trattamento e sulle garanzie applicabili agli eventuali trasferimenti fuori dallo Spazio economico europeo scrivendo al recapito sopra indicato.</p>
    <p>I collegamenti a WhatsApp, Instagram e ad altri siti portano a servizi esterni. Se scegliete di usarli, i dati inviati tramite tali servizi sono trattati anche dai rispettivi gestori secondo le loro informative. Il pulsante WhatsApp apre la conversazione solo quando lo selezionate: la presenza del collegamento non invia da sola un messaggio.</p>

    <h2>Per quanto tempo conserviamo i dati</h2>
    <p>Le richieste sono conservate per il tempo necessario a rispondere e seguire il confronto sul progetto. Se nasce un incarico, i dati necessari proseguono nel rapporto contrattuale e negli adempimenti applicabili. L’eventuale conservazione ulteriore è limitata alle esigenze di tutela di un diritto o agli obblighi di legge. Potete chiedere la cancellazione quando il trattamento non è più necessario, fatti salvi questi obblighi.</p>
    <p>I dati di sessione e le informazioni tecniche seguono il ciclo di vita del servizio a cui si riferiscono. I collegamenti di trasferimento hanno una scadenza; la scadenza dell’accesso al link non coincide necessariamente con la cancellazione delle copie di lavoro relative all’incarico. Per informazioni su un caso specifico contattateci.</p>

    <h2>I vostri diritti</h2>
    <p>Nei casi previsti dal Regolamento (UE) 2016/679 potete chiedere accesso, rettifica, cancellazione, limitazione del trattamento e portabilità dei dati, e opporvi ai trattamenti basati sul legittimo interesse. Se un trattamento si basa sul consenso, potete revocarlo senza pregiudicare quanto già svolto lecitamente. Potete inoltre presentare un reclamo al <a href="https://www.garanteprivacy.it/" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a>.</p>
    <p>Per esercitare un diritto scrivete a <a href="mailto:info@flightpr.it">info@flightpr.it</a>, specificando la richiesta e i dati utili a identificarla. Non sono utilizzati processi decisionali automatizzati o profilazione per valutare le richieste del modulo.</p>
    <p>Per cookie, sessioni e servizi esterni consultate anche la <Link href="/cookie-policy">Cookie Policy</Link>.</p>
  </main>;
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie e tecnologie del sito",
  description: "Informazioni sui cookie tecnici, sulle sessioni dell’area riservata e sui servizi esterni utilizzati dal sito Flight P.R.",
  alternates: { canonical: "/cookie-policy" },
  robots: { index: false, follow: true },
  openGraph: { title: "Cookie Policy | Flight P.R.", description: "Cookie tecnici, sessioni riservate e collegamenti a servizi esterni.", url: "/cookie-policy", type: "website" },
  twitter: { card: "summary", title: "Cookie Policy | Flight P.R.", description: "Informazioni sulle tecnologie utilizzate dal sito." },
};

export default function Cookies() {
  return <main id="main" className="legal">
    <p className="eyebrow"><span/>Cookie e navigazione</p>
    <h1>Cookie Policy</h1>
    <p>Questa pagina descrive cookie e tecnologie di memorizzazione utilizzati da Flight P.R. Aggiornamento: 27 novembre 2026. Per le informazioni generali sui dati personali consultate l’<Link href="/privacy">informativa privacy</Link>.</p>

    <h2>Che cosa sono i cookie</h2>
    <p>I cookie sono piccoli dati salvati dal browser e ritrasmessi al servizio che li ha creati. Possono servire al funzionamento di una sessione oppure ad altre finalità, come statistiche e pubblicità. Il browser permette di controllarli e cancellarli.</p>

    <h2>Navigazione del sito e modulo contatti</h2>
    <p>Le pagine pubbliche non integrano strumenti applicativi di analytics, pixel pubblicitari, feed social o player video di YouTube e Vimeo. Fotografie e filmati sono presentati come contenuti del sito, distribuiti tramite il sito o i relativi servizi di archiviazione. Il caricamento di una risorsa comporta una connessione al server che la distribuisce, ma non equivale di per sé a un cookie di profilazione.</p>
    <p>Il modulo contatti mantiene i dati inseriti nella pagina durante la compilazione e non li conserva in local storage o session storage. Quando inviate il modulo, la richiesta viene salvata nel database per consentire al team di gestirla, come descritto nell’informativa privacy.</p>

    <h2>Cookie tecnici dell’area riservata</h2>
    <p>L’accesso del personale utilizza l’autenticazione Supabase. I cookie di autenticazione, normalmente riconoscibili dal prefisso <code>sb-</code>, consentono di mantenere e rinnovare la sessione autorizzata. Possono essere suddivisi in più parti dal servizio. Non sono cookie pubblicitari e non vengono impostati dal modulo pubblico per profilare chi richiede informazioni.</p>
    <p>La durata dipende dalla sessione e dalle impostazioni del servizio di autenticazione; i token possono essere rinnovati mentre l’account resta collegato. Per chiudere una sessione usate l’uscita dall’area riservata; potete anche rimuovere i cookie dalle impostazioni del browser. Il blocco dei cookie tecnici può impedire l’accesso o il mantenimento della sessione.</p>

    <h2>Servizi esterni e preferenze</h2>
    <p>I link WhatsApp, Instagram, email e telefono si attivano quando li selezionate. Aprendo un sito o un’app esterna si applicano le tecnologie e le informative del rispettivo gestore. Non viene incorporato un feed social per il solo fatto di mostrare il link.</p>
    <p>Nell’attuale configurazione applicativa non sono presenti categorie facoltative di cookie da attivare tramite una scelta di consenso. Se saranno introdotti strumenti che richiedono tale scelta, questa pagina e i relativi controlli verranno aggiornati prima della loro attivazione. È possibile modificare le preferenze del browser per cancellare o bloccare i cookie del sito, tenendo conto degli effetti sulle funzioni riservate.</p>

    <h2>Contatti</h2>
    <p>Per informazioni su questa pagina scrivete a <a href="mailto:info@flightpr.it">info@flightpr.it</a>. Il titolare del sito è Flight P.R. di Simone Angelini, con sede in Viale Bruno Pelizzi 163, 00173 Roma, P.IVA 18244501005.</p>
  </main>;
}

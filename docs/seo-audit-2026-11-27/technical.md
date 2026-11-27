# SEO tecnico — Flight P.R.

Verifica: 27 novembre 2026, circa 01:26 CET. Ambiti separati: produzione `https://flightpr.it`, applicazione locale `http://localhost:3000`, sorgente corrente. Nessuna modifica applicativa effettuata. Analisi esterna limitata dalla manutenzione intenzionale; non si assume che il locale sia già distribuito.

## Esito e punteggio

**Produzione: criticità di disponibilità osservata, punteggio complessivo non valutabile come sito di contenuti durante la manutenzione.** Homepage 503; stato corretto per manutenzione temporanea, ma prolungarlo può ridurre crawl e presenza in ricerca. Non è prova di deindicizzazione già avvenuta.

**Versione locale: indice tecnico editoriale 62/100**, euristico, non una metrica Google o Lighthouse. Categorie non misurate (CWV reali, mobile visuale) escluse dal giudizio quantitativo.

| Area | Esito | Evidenza |
|---|---|---|
| Disponibilità produzione | Fail condizionato alla durata | GET `/` → 503, Retry-After 3600 |
| Robots | Pass | 200 live e locale; Allow /; intranet/API/transfer esclusi |
| Sitemap | Warn | Locale 6 URL, inclusi 2 noindex; mancano 6 album pubblicati |
| Canonical | Fail locale album | Album ereditano canonical homepage |
| Redirect domini | Pass | http→https 308; www→apex 308 |
| 404 | Pass locale | URL inesistente, chi-siamo ed eventi → 404 |
| Sicurezza trasporto | Pass parziale | HTTPS verificato; HSTS 63072000 live |
| Headers difensivi | Warn / verifica post-lancio | CSP, XFO, nosniff, Referrer-Policy non presenti sulla risposta manutenzione; nessuna configurazione globale nel codice |
| Mobile HTML | Pass parziale | viewport corretto, lang=it; nessuna conclusione su interazione senza prova visuale |
| CWV | Non misurato qui | Nessun dato CrUX/GSC connesso; dev non equivalente a produzione |
| SSR | Pass con riserva visuale | H1, descrizioni, canonical e JSON-LD nel corpo HTML iniziale delle 6 pagine principali |
| IndexNow | Non rilevato | Nessuna integrazione rilevata; opportunità bassa priorità, non requisito Google |

## Evidenze produzione

- `https://flightpr.it/`: `HTTP/2 503`, `Cache-Control: private, no-store`, `Retry-After: 3600`, `Strict-Transport-Security: max-age=63072000`. HTML titolo "Manutenzione in corso | Flight P.R.".
- `http://flightpr.it/`: 308 verso `https://flightpr.it/`.
- `https://www.flightpr.it/`: 308 verso `https://flightpr.it/`.
- `https://flightpr.it/robots.txt`: 200 text/plain. Regole identiche al locale: wildcard allow root, disallow `/portfolio/demo-`, `/intranet`, `/api/`, `/t/`.
- `https://flightpr.it/sitemap.xml`: 200 XML; **8 URL**, ancora `/eventi` e `/chi-siamo`, tutte lastmod `2026-11-03T21:42:43.409Z`. Questo differisce dal sorgente locale corrente.
- `proxy.ts` e `lib/site-maintenance.ts`: `SITE_MAINTENANCE === "true"` produce 503 sulle pagine pubbliche, mantiene disponibili robots, sitemap e infrastruttura. Non è stata letta o modificata la configurazione remota.

## Priorità

### Critica, se il sito deve già essere aperto al pubblico

**T01 — Manutenzione pubblica 503.** Pubblicare la versione verificata e disabilitare il flag di manutenzione al lancio autorizzato. Mantenere 503 + Retry-After durante lavori brevi è appropriato; evitare che resti attiva indefinitamente. Controllare poi stato 200 sulle pagine, risorse e log Googlebot. Non sostituire la manutenzione con 200 o noindex generalizzato.

### Alta

**T02 — Canonical errati negli album (verificato locale).** `app/layout.tsx` imposta `alternates.canonical: "/"`; `app/portfolio/[slug]/page.tsx` genera solo il titolo. Risposta HTML di `/portfolio/18-silvia` e `/portfolio/18-viola`: `<link rel="canonical" href="https://flightpr.it"/>`. Sei album pubblici scoperti da link portfolio. Inserire canonical assoluto/self-referencing per ciascun album pubblicato in generateMetadata; mantenere redirect legacy 308 da 50-anniversario al nuovo slug e notFound per album inesistenti. Un canonical alla home segnala impropriamente consolidamento: non prova che Google lo abbia accettato.

**T03 — Album assenti dalla sitemap e URL esclusi presenti (locale).** `app/sitemap.ts` contiene solo 6 pagine statiche; i 6 album linkati non compaiono. Privacy e cookie hanno noindex ma sono incluse. Generare sitemap anche da album pubblicati, escludere bozze, noindex e URL ritirati. Mancanza in sitemap non impedisce di per sé il crawl: gli album hanno link HTML navigabili.

**T04 — Produzione e locale non allineati.** Sitemap live contiene ancora eventi/chi-siamo, già rimossi dal locale. Dopo distribuzione verificare che sitemap/robots, pagine e relative cache riflettano la stessa release; non dedurre dal codice uno stato remoto già applicato.

### Media

**T05 — lastmod artificiali.** `app/sitemap.ts` usa `new Date()` per ogni URL. Usare la data reale di aggiornamento sostanziale o omettere lastmod se non affidabile; album da updated_at. changefreq/priority non compensano lastmod non affidabili.

**T06 — Meta album generiche.** Album ereditano descrizione home; aggiungere descrizioni originali basate su progetto, occasione, luogo reale e servizi, senza inventare informazioni. Open Graph per album dovrebbe usare copertina e URL specifici.

**T07 — Dati album sempre no-store.** `lib/portfolio/server.ts` usa fetch Supabase `cache: "no-store"`; React cache deduplica nella richiesta, non crea cache persistente. Tutta la pagina portfolio attende i dati. Valutare cache con invalidazione dopo salvataggio/pubblicazione e streaming della hero; misurare su build production prima di scegliere TTL. Non esporre bozze né cache privata.

**T08 — Header difensivi.** Sulla risposta manutenzione live mancano CSP/X-Frame-Options/X-Content-Type-Options/Referrer-Policy; `next.config.ts` non definisce headers globali. Verificare pagine 200 dopo lancio e introdurre policy compatibili con media, Supabase e moduli. Sono igiene di sicurezza, non dichiarati fattori diretti di ranking. HSTS presente.

**T09 — Privacy/cookie canonical homepage.** Pagine noindex ereditano canonical root e descrizione marketing. Impostare canonical self-referencing o rimuoverlo su pagine escluse, mantenendo noindex e collegamenti footer. Rimuoverle dalla sitemap; non renderle inaccessibili agli utenti.

### Bassa

**T10 — IndexNow opzionale.** Non rilevato. Valutare per notificare modifiche pubbliche a Bing e motori aderenti; non serve per Google e non garantisce indicizzazione. Priorità dopo disponibilità, canonical e contenuti.

## Punti positivi

- Homepage, matrimoni, portfolio, contatti, privacy e cookie locali rispondono 200; URL inesistente risponde 404 reale.
- `/chi-siamo` e `/eventi` locali rispondono 404 coerente con ritiro temporaneo richiesto. Non suggerire ripristino automatico; valutare redirect solo se esiste destinazione pertinente.
- Canonical self-referencing corretto sulle 4 principali pagine marketing.
- Metadati essenziali e contenuti testuali disponibili nell'HTML server; `lang="it"` e viewport presenti.
- Intranet e transfer dichiarano noindex/follow false e rimuovono canonical nel layout; domini workspace hanno private robots.
- Redirect apex/HTTPS e URL slugs puliti.

## Accesso a dati esterni

`backlinks_auth.py --check`: Tier 0, nessuna chiave Moz o Bing rilevata; Common Crawl utilizzabile ma nessun dato backlink acquisito in questo incarico tecnico. Non attribuire DA, spam score o numeri di referring domains.

`google_auth.py --check`: primo tentativo bloccato da dipendenza Python `requests` mancante; rieseguito nel virtualenv temporaneo predisposto dal coordinatore, esito **Credential Tier -1: nessuna credenziale configurata**, tutte le API Google risultano MISSING. Controllo aggiuntivo solo di presenza: assenti i file Google API/OAuth sia Codex sia legacy Claude; variabili GOOGLE_APPLICATION_CREDENTIALS, GOOGLE_API_KEY, GA4_PROPERTY_ID e GSC_PROPERTY non valorizzate nel processo. Nessun valore segreto letto/stampato. Quindi non sono disponibili in questa analisi stato URL Search Console, clic, impression, GA4 o CrUX autenticato. Questo non dimostra che l'azienda non li abbia in altri account.

## Limiti

Non si attribuiscono punteggi CWV a partire da next dev, non si assume errore TLS (curl ha verificato HTTPS), non si afferma deindicizzazione, non si simulano dati Google e non si equipara robots consentito a indicizzazione garantita. CSP/header live osservati riguardano la risposta manutenzione, non pagine produzione 200 ancora non accessibili.

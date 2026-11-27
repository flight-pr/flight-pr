# Piano operativo SEO e GEO — Flight P.R.

27 novembre 2026. Basato sull'audit della versione locale e sulle verifiche pubbliche durante manutenzione. **Interventi proposti, non ancora applicati.** Stime di lavoro indicative, da validare con chi implementa; non sono promesse di ranking o tempi di indicizzazione. File di riferimento al momento dell'analisi.

## Prima del rilancio

| ID / priorità | Azione | Dove / responsabile | Stima | Verifica di completamento |
|---|---|---|---|---|
| P0 · Critica se il sito deve essere pubblico | Distribuire versione verificata e chiudere manutenzione al lancio concordato | Deploy / `SITE_MAINTENANCE`, `proxy.ts`, `lib/site-maintenance.ts`; responsabile rilascio | 30–60 min, oltre alle correzioni | Home, servizi e album pubblici 200; contenuti corretti; HTTPS/www 308; nessun noindex accidentale |
| P1 · Alta | Canonical autonomo per ciascun album; description, titolo social e copertina specifici | `app/portfolio/[slug]/page.tsx`, metadata root; sviluppatore + contenuti | 2–4 h | Tutti i 6 album hanno canonical verso il proprio URL; HTML server e anteprime distintivi; inesistenti 404 |
| P2 · Alta | Sitemap da sole pagine indicizzabili e album pubblicati; rimuovere policy noindex e URL ritirati; lastmod reale | `app/sitemap.ts`, `lib/portfolio/server.ts`; sviluppatore | 2–4 h | Catalogo attuale previsto: 10 URL canoniche (4 marketing + 6 album); nessuna bozza, noindex, 404 o redirect. URL incrementali coerenti con nuove pubblicazioni |
| P3 · Alta | Comprimere showreel home 153 MB e hero portfolio 59,4 MB; poster e varianti mobile; differire i video sotto piega | `components/showreel.tsx`, `app/portfolio/page.tsx`, `app/matrimoni/roma-film.tsx`, asset media; editor video + sviluppatore | 0,5–1,5 giorni | Download dei film sotto piega assente prima della prossimità alla viewport; qualità visiva approvata; frame/poster stabile; autoplay muto e loop conservati dove richiesti |
| P4 · Alta per fiducia e raccolta contatti | Completare le policy placeholder secondo i trattamenti reali | Privacy, cookie policy, modulo contatti; titolare + chi cura i testi informativi | 2–6 h più revisione | Nessun placeholder; informazioni coerenti con modulo, archiviazione e tecnologie effettive; link sempre disponibili |

Il 503 è corretto per una breve manutenzione intenzionale: non trasformarlo in una pagina di errore con 200 e non disattivarlo prima che la release sia pronta. Non è stato accertato un danno di indicizzazione già avvenuto.

## Entro la prima settimana

| ID / priorità | Azione | Dove / responsabile | Stima | Verifica di completamento |
|---|---|---|---|---|
| P5 · Alta | Schede originali per i sei progetti, con campi gestibili nell'intranet | Album, schema dati e portfolio manager; contenuti + sviluppatore | 1–2 giorni | Ogni progetto spiega contesto, incarico e contributo reali; luogo/data solo se pubblicabili; link al servizio pertinente |
| P6 · Alta | Chiarire servizio Matrimoni: consegne, tempi approvati, copertura, opzioni e modalità operative | Blocchi esistenti di `/matrimoni`; referente commerciale + copy | 3–6 h | Un potenziale cliente trova risposte alle domande principali prima di aprire il modulo; nessuna promessa non approvata |
| P7 · Media | Aggiornare title e snippet; mantenere H1, font e design approvati | Metadata Matrimoni/Portfolio e album; contenuti + sviluppatore | 1–2 h | Title descrittivi e unici, description aderenti alle pagine; nessuna città non verificata |
| P8 · Media | `Organization` con `@id`, logo e contatti; `Service`, breadcrumb e album collegati | Root e pagine pertinenti; sviluppatore | 3–6 h | JSON valido; controlli Schema.org/Google pertinenti; dati uguali al testo visibile. Nessun indirizzo/rating/data inventati |
| P9 · Media | Fallback visibile per contenuti animati e migliore area tappabile del menu | `components/ui.tsx`, hero, CSS navbar; sviluppatore UI | 2–4 h | Home leggibile senza JS e con hydration fallita; ingresso animato conservato con JS; bottone menu comodo senza cambiare icona |
| P10 · Media | Misurare build pubblica, collegare strumenti disponibili e fissare baseline | Search Console, analytics/RUM, Lighthouse; responsabile sito | 0,5–1 giorno | Mediana di almeno tre run per pagina/dispositivo; dataset con condizioni; GSC per sitemap e URL. INP da campo quando disponibile |

## Entro un mese

| ID / priorità | Azione | Dove / responsabile | Stima | Verifica di completamento |
|---|---|---|---|---|
| P11 · Media | Derivati immagine card/hero/thumb e consegna responsive | Pipeline upload, componenti immagine, storage/CDN | 0,5–1,5 giorni | `srcset`/varianti effettivi o loader equivalente; file adatto al viewport/DPR; nessuna regressione di nitidezza o CLS |
| P12 · Media | Portfolio: ridurre dipendenza dati sul percorso critico | Query pubbliche Supabase, cache invalidabile, Suspense | 0,5–1 giorno | TTFB/p95 confrontato prima e dopo; salvataggio/pubblicazione aggiorna subito; bozze e dati privati non esposti |
| P13 · Media | Identità, qualifiche e numeri contestualizzati | Blocchi esistenti, footer e schede progetto | 3–6 h più raccolta prove | Ruoli e area reali; significato verificabile di ENAC/EASA e standard RAI; perimetro dei counter 2025 esplicito |
| P14 · Media | Verificare Business Profile e profili ufficiali; uniformare nome, telefono e dominio | Google, Instagram, Matrimonio.com e profili effettivamente posseduti | 0,5–1 giorno | Proprietà confermata, categoria/area aderenti al lavoro; modello SAB se pertinente; nessuna sede virtuale o fittizia |
| P15 · Media | Casi studio e crediti editoriali da partner reali | Location, clienti e collaborazioni autorizzate | Continuativo | Link/menzioni pertinenti e autentiche; schede progetto collegate; consenso per dettagli pubblicabili |
| P16 · Bassa | Verificare WhatsApp durante tutto il wizard mobile | Contatti e componenti flottanti | 1–2 h | Nessuna copertura di campi, errori, opzioni e pulsanti su viewport bassi e con tastiera aperta |

## Backlog

- `llms.txt` editoriale opzionale dopo le correzioni fondamentali, solo con fatti e link canonici: 1–2 h. Non è requisito Google né garanzia di citazione AI.
- IndexNow per Bing, se utile al volume di aggiornamenti: facoltativo e successivo a disponibilità/canonical/contenuti.
- Ottimizzare font e bundle solo su una build reale misurata; mantenere lo stile richiesto e distinguere gli strumenti di sviluppo.
- Valutare eventuali pagine servizio aggiuntive in base a domanda reale e lavori disponibili. Non ripristinare automaticamente Eventi/Chi siamo né creare decine di pagine città quasi identiche.
- Ampliare sicurezza degli header dopo verifica delle pagine pubbliche200: trattare come intervento tecnico separato e compatibile con media/moduli.

## Accettazione del rilancio

1. Controllare le 10 URL principali e un percorso inesistente: stato, canonical, robots, title, description, JSON-LD e asset; i sei album devono essere raggiungibili da link HTML e sitemap.
2. Verificare nuovi album, modifica titolo/copertina e ritiro dalla pubblicazione: aggiornamento di metadata, griglia, sitemap e cache; bozze escluse.
3. Controllare home, matrimoni, portfolio, album e contatti su desktop/mobile, senza JS e con riduzione movimento; test completo form in un contesto di prova autorizzato.
4. Misurare produzione su rete mobile simulata e dispositivi reali; registrare i byte dei video, non soltanto richieste già completate. I valori locali di questo audit non certificano CWV.
5. Inviare sitemap e ispezionare URL in Search Console; monitorare errori e canonical scelti. La richiesta non garantisce inclusione immediata.

## KPI senza obiettivi inventati

| Indicatore | Baseline attuale | Come usarlo |
|---|---|---|
| Pagine marketing pubbliche raggiungibili | Home osservata503 | Al rilancio tutte le destinazioni previste200; monitoraggio disponibilità |
| Canonical album corretti | 0/6 nel locale analizzato | 6/6, poi controllo a ogni nuova pubblicazione |
| Copertura sitemap del catalogo previsto | 4/10 dopo canonical fix | 10/10 finché il catalogo resta di sei album; nessuna URL esclusa |
| CWV pubblici al 75° percentile | Non acquisiti | LCP≤2,5s, INP≤200ms, CLS≤0,1 come soglie Google; dichiarare mancanza di copertura |
| Clic/impression/CTR/query organiche | Nessuna fonte autenticata disponibile | Misurare variazioni per pagina e stagionalità; nessuna previsione percentuale oggi |
| Lead qualificati e conversioni | Non misurati nell'audit | Collegare richieste, sorgente e risultato con dati minimi necessari |
| Citazioni AI | Non misurate | Paniere documentato di 10–20 prompt, ripetuto con contesto comparabile; distinguere menzione, link e traffico |

L'obiettivo iniziale è rendere la release accessibile, coerente e informativa. Obiettivi di traffico e lead vanno definiti dopo una baseline, tenendo conto della stagionalità dei servizi.

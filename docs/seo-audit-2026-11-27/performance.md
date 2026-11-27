# Audit prestazioni e immagini — Flight P.R.

Data: 27 novembre 2026, Europe/Paris. Nessuna modifica applicata al sito.

## Copertura e limiti

La produzione `https://flightpr.it/` restituisce HTTP 503, `Retry-After: 3600`, `Cache-Control: private, no-store` e server Vercel. Non è stato martellato il servizio dopo questa indicazione. PageSpeed Insights API pubblico ha risposto HTTP 429 con quota esaurita. Non sono disponibili dati CrUX, INP di utenti reali o un punteggio Lighthouse affidabile della produzione. **Punteggio Performance Lighthouse: non disponibile. Stato Core Web Vitals di produzione: non determinabile**, non un pass e non un fail dedotto dal locale.

Eseguito Chrome headless reale contro il server Next in sviluppo già attivo su `http://localhost:3000`: quattro pagine, desktop e mobile, un campione per combinazione, rete e CPU senza throttling, cache HTTP disabilitata via CDP, osservazione sino a quattro secondi dopo `load`, nessuna interazione e nessuno scroll. Il mobile è una viewport simulata su CPU desktop, non uno smartphone reale. Non equivale a una misurazione prestazionale di build produzione. LCP e CLS sotto sono osservazioni locali, non percentile75, non INP. Il contesto browser è stato riutilizzato per ciascun gruppo desktop/mobile ma ogni pagina ha una nuova tab e cache HTTP disabilitata.

Dati grezzi riproducibili: `evidence/performance-browser.json`, include navigazioni, paint, candidati LCP, shift, longtask, risorse CDP, immagini con dimensioni e video con durata. Nessun longtask >50ms osservato nella finestra degli otto campioni; non dimostra l'assenza di problemi INP durante uso del form o gallery.

## Misure laboratorio locali

| URL | Viewport | TTFB navigazione | Ultimo candidato LCP osservato | CLS nella finestra |
|---|---|---:|---:|---:|
| / | desktop 1440×1000 DPR1 | 45 ms | 1116 ms | 0.00000 |
| /portfolio | desktop 1440×1000 DPR1 | 202 ms | 464 ms | 0.00000 |
| /matrimoni | desktop 1440×1000 DPR1 | 72 ms | 1212 ms | 0.00000 |
| /contatti | desktop 1440×1000 DPR1 | 31 ms | 148 ms | 0.01528 |
| / | mobile 390×844 DPR3 | 36 ms | 1044 ms | 0.00000 |
| /portfolio | mobile 390×844 DPR3 | 159 ms | 404 ms | 0.00000 |
| /matrimoni | mobile 390×844 DPR3 | 30 ms | 1056 ms | 0.00000 |
| /contatti | mobile 390×844 DPR3 | 52 ms | 176 ms | 0.00000 |

I campioni soddisfano le soglie numeriche LCP≤2500ms e CLS≤0,1 nella finestra osservata. Non è corretto riportare «Core Web Vitals superati»: manca INP e mancano visite reali. Riferimento soglie e percentile75: [Google Web Vitals](https://web.dev/articles/vitals).

## Problemi prioritari

### Alta — showreel homepage 153,31 MB

`data/media.ts` imposta `showreelVideo` su `https://www.andreban.com/storage/flightpr/home.mp4`. `components/showreel.tsx` lo monta con `autoplay muted loop playsInline preload="metadata"`. Header HEAD HTTP200 conferma Content-Length **153.307.695 byte**. Chrome rileva un video1920×1080 di **220,98 secondi**, con playback attivo pur essendo sotto la hero. È una risorsa esterna enorme per un loop decorativo e compete con contenuti ancora da caricare, soprattutto su mobile. `preload="metadata"` non è un limite al download quando il video viene riprodotto automaticamente.

Azione: conservare l'effetto visivo ma creare un teaser breve e compresso, con target iniziale da verificare a qualità visiva equivalente di 2–5MB, versione mobile e poster; avviare download/playback del video sotto piega soltanto quando si avvicina alla viewport, interrompere playback fuori viewport, rispettare riduzione movimento e risparmio dati. Non rinviare l'immagine LCP della hero. Il target dimensionale è un budget proposto, non un risparmio già conseguito.

### Alta — hero portfolio 59,40 MB senza poster

`app/portfolio/page.tsx` monta `https://drive.flightpr.it/media/h-portfolio.mp4` autoplay loop, senza attributo poster. HEAD conferma HTTP200 e **59.401.717 byte**; video1920×1080, durata49,17s. È risultato il candidato LCP delle due visite portfolio. Il filmato parte presto sul collegamento locale veloce ma il risultato non si trasferisce a 4G/CPU lenta. Sulla rete è servito con HTTP206/range; questo permette richieste parziali ma non trasforma la risorsa in un video leggero né garantisce bitrate adattivo.

Azione: teaser breve compresso e varianti mobili, MP4 faststart, poster WebP/AVIF coerente visivamente e prioritario. Per la hero non applicare un lazy load indiscriminato: rendere subito il poster e poi sostituirlo con il primo frame del video senza spostamenti. Valutare CDN/caching; il HEAD corrente espone `cf-cache-status: DYNAMIC`.

### Alta — matrimoni carica due video anche prima dello scroll

Nel campione desktop e mobile, entro `load+4s`, sono stati completati i download di `teaser.mp4` **4.758.737 byte** e `roma-sposa/passerella.mp4` **4.204.223 byte**: quasi9MB solo di filmati. Il primo è la hero, il secondo si trova più in basso. `app/matrimoni/roma-film.tsx` usa `preload="auto"`; quindi anche disabilitare autoplay via motion preference non impedisce automaticamente questo pre-caricamento.

Azione: per RomaFilm attivare il `src` quando la sezione sta per entrare in viewport, lasciando poster e dimensioni riservate. Per hero comprimere ulteriormente e consegnare varianti mobili. Il media component della hero ha già un buon pattern poster desktop/mobile + fallback statico quando l'utente richiede meno movimento: mantenerlo.

### Media — varianti immagini non generate

Homepage, portfolio, album e varie sezioni matrimoni usano Next Image con `unoptimized`. Nei DOM osservati `srcset` è assente: `sizes` da solo non crea file responsive quando l'ottimizzazione è disattivata. La stessa copertina può essere scaricata per card, hero e mobile. Esempi: cover portfolio950px su card410px desktop; logo naturale1030px visualizzato56–100px. Su mobile DPR3 non si deve confrontare soltanto larghezza fisica CSS e naturale per dichiarare spreco: parte della risoluzione è appropriata al DPR.

Azione: generare derivati cover/card/hero/thumb a upload (opzione coerente con pipeline WebP esistente) o configurare un image CDN/loader Next; mantenere `sizes`, lazy load sotto piega e preload solo per hero. Non occorre convertire WebP già efficienti indiscriminatamente ad altri formati. Hero homepage `hero-new.webp` pesa solo69.532byte, già un buon risultato; manifesto `about-new.webp`393.928byte e poster homepage266KB sono candidati alla verifica mobile visiva. I JPG fino21MB trovati su disco non sono un problema utente dimostrato se non vengono richiesti: pulizia repository separata dalla priorità rete.

### Media — dipendenza sincrona portfolio da Supabase a ogni richiesta

`lib/portfolio/server.ts` usa `connection()` e fetch `cache:"no-store"`; `components/portfolio-grid.tsx` attende la query prima di poter completare la pagina. I campioni TTFB locali portfolio159–202ms, contro homepage36–45ms, indicano la differenza ma due campioni non isolano causalità o p95. Il codice conferma comunque il percorso critico DB.

Azione: cache breve con invalidazione su pubblicazione/modifica (preservando aggiornamento tempestivo dei contenuti), query ridotta ai campi necessari al grid e streaming con Suspense per non vincolare hero e primi byte ai dati album. Misurare TTFB in produzione prima e dopo.

### Bassa — controllare font e JavaScript dopo build

`app/layout.tsx` carica Manrope, Cormorant Garamond e due istanze Montserrat, con cinque font applicativi pre-caricati osservati, circa134,7KB complessivi più header; un sesto font è dei Next DevTools. Verificare sottoinsiemi e pesi effettivamente usati e deduplicare Montserrat se possibile mantenendo gli stili richiesti dal cliente. Non rimuovere famiglie tipografiche automaticamente: l'utente ha chiesto di ripristinare lo stile precedente.

Il traffico JS misurato comprende React development, Next DevTools, Fast Refresh e Agentation locale. Non usarne il peso per giudicare il bundle reale. Rimisurare una build produzione senza questi strumenti; valutare Framer Motion e confini client dopo che i video sono stati corretti.

## Osservazioni positive

- Hero homepage WebP≈70KB con preload, immagine servita presto.
- Dimensioni/aspect ratio generalmente riservati; CLS basso negli otto campioni.
- Poster e preferenza reduced-motion già gestiti nella hero matrimoni.
- File media supportano byte-range.
- Nessun longtask nella breve osservazione senza interazioni; la transizione di pagina non emerge come problema principale in questa prova.

## Verifica successiva al ripristino pubblico

1. Lighthouse mobile e desktop su build reale di home, portfolio, matrimoni e album, minimo tre campioni con mediana e waterfall.
2. CrUX/Search Console per LCP, INP, CLS al75°percentile e segmentazione dispositivi; con poco traffico raccogliere RUM e dichiarare la copertura.
3. Interazioni reali su menu, navigazione, form contatti e lightbox per individuare task lunghi; non sostituire INP con TBT.
4. Budget iniziale da concordare: video decorativo breve, poster hero<150KB quando la qualità lo consente, caricamento media fuori viewport differito, nessuna regressione visiva.

Riferimento implementazione lazy video e poster per LCP: [Google web.dev — Lazy loading video](https://web.dev/articles/lazy-loading-video). Le raccomandazioni di visibilità e budget sono inferenze ingegneristiche applicate alle evidenze del codice e della rete, non promesse di ranking.

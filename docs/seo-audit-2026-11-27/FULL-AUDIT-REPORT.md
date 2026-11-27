# Audit SEO e GEO completo — Flight P.R.

**27 novembre 2026 · Europe/Paris**

**Il sito ha una buona base visiva e tecnica, ma la versione locale richiede correzioni a canonical, sitemap, peso dei video e contenuti dei progetti prima del rilancio. Il dominio pubblico è in manutenzione intenzionale HTTP 503.** Nessuna modifica al sito, pubblicazione o variazione della manutenzione è stata eseguita durante l'analisi.

## Sintesi e perimetro

- **Produzione `https://flightpr.it/`: non valutabile come sito di contenuti durante la manutenzione.** Osservati 503 e `Retry-After: 3600`; robots e sitemap restano raggiungibili. La sitemap pubblica appartiene a una versione diversa da quella locale.
- **Versione locale aggiornata: indice SEO editoriale provvisorio 57/100**, calcolato sul 90% del peso delle categorie; prestazioni di produzione non misurabili ed escluse. Non è un punteggio Google, Lighthouse o una stima di ranking.
- **Preparazione GEO locale: 55/100.** Misura la disponibilità di contenuti e segnali utili all'estrazione, non la frequenza di citazione nei motori AI, che non è stata misurata.
- **Attività:** agenzia di fotografia, video e produzione visiva con portfolio, matrimoni, feste e servizi sul posto; componente di attività con area di servizio. Sede e modello di ricevimento clienti da confermare.
- **Copertura:** 12 URL pubbliche locali uniche, tutte le pagine collegate nel perimetro trovato; 6 album pubblicati. Crawl fino a esaurimento della coda, limite 500, un secondo fra richieste, rispetto robots, timeout 30s e massimo tre redirect. Il limite 500 non significa 500 pagine analizzate.
- **Verifiche aggiuntive:** HTML iniziale, sorgenti, browser desktop/mobile, sei screenshot, otto campioni di prestazioni locali, cinque siti concorrenti nel campione di ricerca e controlli di disponibilità delle fonti esterne.

Non c'era una cache SEO precedente. Non esisteva una baseline drift. Search Console, GA4, Moz/Bing e DataForSEO non sono connessi nel contesto disponibile; PageSpeed Insights ha risposto 429. Non si deducono traffico, indicizzazione effettiva o assenza di backlink da questi limiti.

### Cinque problemi prioritari

| Priorità | Problema verificato | Ambito | Conseguenza / azione |
|---|---|---|---|
| Critica **solo se il sito dovrebbe già essere aperto** | Pagine pubbliche in manutenzione 503 | Produzione | Il contenuto normale non è acquisibile. Al lancio distribuire la versione verificata e rimuovere la manutenzione; non disabilitarla durante l'audit |
| Alta | Tutti i 6 album dichiarano la homepage come canonical | Locale | Segnale di consolidamento errato; impostare canonical autonomo per album |
| Alta | 6 album assenti dalla sitemap; 2 pagine noindex presenti | Locale | Allineare sitemap, canonical e pubblicazione; aggiornare anche la release pubblica |
| Alta | Video home 153,3 MB e portfolio 59,4 MB, autoplay | Asset effettivamente richiesti dal locale | Preparare teaser compressi, poster, varianti mobile e caricamento dei video sotto piega vicino alla viewport |
| Alta | Album senza contesto e servizi senza dettagli di consegna sufficienti | Locale | Aggiungere casi reali e informazioni pratiche verificabili, utili a clienti e sistemi AI |

### Cinque interventi rapidi

1. Canonical self-referencing, description e copertina social per ogni album, generati dai dati pubblicati.
2. Sitemap con pagine pubbliche indicizzabili e album; escludere noindex, bozze e URL ritirati; lastmod solo reale.
3. Title più descrittivi per Matrimoni e Portfolio, conservando gli H1 e lo stile grafico approvati.
4. Breve presentazione fattuale del team/offerta/area confermata in un blocco esistente, con contatti coerenti.
5. Aggiornare il nodo azienda `Organization` con `@id` e logo verificato; collegare i servizi reali, senza inventare indirizzi o recensioni.

## Metodo del punteggio

Giudizio editoriale del presente audit, con confidenza media: utile per ordinare gli interventi e confrontare una successiva verifica con gli stessi criteri. Non implica precisione statistica. Nessuna penalizzazione numerica per un dato non disponibile; il punteggio pubblico complessivo rimane non disponibile.

| Categoria | Peso skill | Valutazione locale /100 | Base del giudizio |
|---|---:|---:|---|
| SEO tecnico | 22% | 62 | SSR, redirect, URL e robots favorevoli; canonical e sitemap incoerenti |
| Qualità dei contenuti | 23% | 54 | Buona prova visiva, poche informazioni operative e prove di competenza |
| On-page | 20% | 60 | Titoli unici e un H1 per pagina, metadata album e social generici |
| Dati strutturati | 10% | 45 | JSON valido e contatti presenti; tipo deprecato e grafo incompleto |
| Prestazioni / CWV produzione | 10% | N/D | 503 pubblico, PSI 429, nessun dato campo acquisito |
| Preparazione AI / GEO | 10% | 55 | SSR e struttura presenti, citabilità e autorità documentata limitate |
| Immagini | 5% | 70 | WebP e layout riservati, consegna responsive e contesto da migliorare |

Formula: `(62×22 + 54×23 + 60×20 + 45×10 + 55×10 + 70×5) / 90 = 57,29 → 57/100`. La copertura del peso è 90%, **non una dichiarazione che il 90% di tutti i controlli possibili sia stato misurato**.

Rubrica on-page: title/description12/20, gerarchia18/20, canonical4/20, collegamenti16/20, metadata social10/20. Rubrica immagini: formati20/20, contesto/alt12/20, varianti responsive5/20, priorità/lazy15/20, dimensioni/layout18/20. Le rubriche degli specialisti sono nei rapporti allegati. Il punteggio GEO incorpora struttura e media e non è direttamente confrontabile con il solo indicatore di citabilità dei contenuti.

## 1. Disponibilità, crawl e indicizzazione

La risposta pubblica 503 è coerente con una manutenzione temporanea e con `SITE_MAINTENANCE` nel codice. Non è evidenza di un guasto imprevisto né prova che Google abbia già deindicizzato il sito. Se protratta, una risposta5xx riduce il crawl e può portare alla rimozione di URL dall'indice; al ripristino serve ricontrollare lo stato effettivo. [Google — gestione degli status HTTP](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes).

HTTP→HTTPS e www→dominio principale usano308 corretti. Il locale restituisce200 sulle 12 pagine analizzate e404 reali per URL inesistenti. `/eventi` e `/chi-siamo` sono ritirati intenzionalmente; non se ne propone il ripristino automatico. Gli spazi privati Intranet/Transfer hanno esclusioni robots e noindex nei layout; non sono stati sottoposti a crawl autenticato.

**Canonical album:** `app/layout.tsx` fornisce il canonical root; `app/portfolio/[slug]/page.tsx` genera solo il titolo e lo eredita. Tutte le 6 pagine album rispondono con canonical `https://flightpr.it`, non con il proprio URL. Gli album sono comunque raggiungibili attraverso link HTML: non sono orfani e non si può affermare che Google abbia accettato il canonical senza URL Inspection. [Google — canonicalizzazione](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

**Sitemap:** il locale contiene6 URL, di cui privacy/cookie noindex; non contiene i6 album. Dopo aver corretto i canonical, il catalogo principale atteso è di10 URL indicizzabili:4 marketing+6 album. La sitemap ne copre4/10. Il40% è copertura del catalogo previsto, non tasso di indicizzazione Google. La sitemap live ha8 URL e include ancora Eventi/Chi siamo: produzione e locale vanno riallineati al deploy. `new Date()` su tutte le URL non rappresenta necessariamente la data di aggiornamento reale. [Google — sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

Gli header difensivi mancanti sulla risposta manutenzione sono un miglioramento di sicurezza da verificare anche sulle pagine 200; non vengono presentati come fattori diretti di ranking. Nessun audit di sicurezza applicativa completo è stato eseguito in questa sede.

## 2. On-page e inventario

Conteggi grezzi del `main` nell'HTML iniziale, inclusi titoli, etichette e controlli; le misure browser escludono alcune stringhe nascoste e possono differire. Non sono soglie minime richieste da Google.

| URL locale | Parole grezze | Stato / canonical | Azione principale |
|---|---:|---|---|
| `/` | 246 | 200 / root corretto | Rendere più specifici identità, prove e servizio senza cambiare hero |
| `/matrimoni` | 336 | 200 / corretto | Dettagli su consegne, tempi reali, copertura e opzioni |
| `/portfolio` | 68 | 200 / corretto | Snippet più descrittivo, contesto e organizzazione progetti |
| `/contatti` | 43 primo step | 200 / corretto | Il wizard può restare breve; migliorare fiducia e chiarezza fuori dal solo modulo |
| `/portfolio/18-viola` | 35 | 200 / homepage errato | Canonical, metadata e scheda progetto |
| `/portfolio/matrimonio-all-aperto` | 35 | 200 / homepage errato | Come sopra, con contesto documentato del servizio |
| `/portfolio/couture-sposa` | 37 | 200 / homepage errato | Raccontare l'incarico e il contesto già presente in Matrimoni |
| `/portfolio/18-silvia` | 32 | 200 / homepage errato | Canonical, metadata e scheda progetto |
| `/portfolio/50-compleanno` | 32 | 200 / homepage errato | Come sopra |
| `/portfolio/60-fabio` | 31 | 200 / homepage errato | Come sopra |
| `/privacy` | 76 | 200 / noindex, canonicalroot | Completare testo, rimuovere dalla sitemap |
| `/cookie-policy` | 69 | 200 / noindex, canonicalroot | Come sopra |

Tutte le pagine hanno un H1. Le6 description album ereditano quella della home; OpenGraph/Twitter sono generici. Nessuna penalità automatica per description duplicate, ma mancano riassunti distintivi e anteprime coerenti. Esempi di title da valutare: «Fotografia, video e drone per matrimoni | Flight P.R.» e «Portfolio fotografico: matrimoni, feste e moda | Flight P.R.». Non aggiungere città non confermate o keyword nascoste.

## 3. Contenuti, esperienza e fiducia

Le fotografie, i progetti e il linguaggio coerente sono punti di forza. Il limite principale è il rapporto fra prova visiva e spiegazione: gli album mostrano il lavoro senza chiarire esigenza, incarico, scelte creative e risultato. Non serve raggiungere un numero prefissato di parole o riaprire sezioni rimosse.

Per ogni album: una scheda originale con occasione, luogo/periodo solo se pubblicabili, contributo del team, servizi effettivi e link pertinente. I campi dovrebbero essere gestibili nell'intranet, così le nuove pubblicazioni mantengono la qualità dei metadati e del racconto.

In Matrimoni mancano risposte sufficientemente concrete su cosa si riceve, tempi effettivi, copertura, combinazione foto/video/drone, modalità di consegna e trasferte. Inserire dati approvati nei moduli esistenti o FAQ visibili essenziali, conservando il design. Il contatto guidato non sostituisce queste informazioni.

Le qualifiche ENAC/EASA e il riferimento «standard RAI» richiedono definizioni e prove pubblicabili; non dedurre certificazioni o partnership dalla sola frase. I counter riportano esplicitamente 2025: non è un errore da correggere cambiando l'anno. Va chiarito il perimetro e aggiornato solo con dati reali. Non è stata verificata amministrativamente l'esattezza delle cifre.

Le due policy dichiarano di essere placeholder. Completarle in coerenza con il modulo e i trattamenti effettivi è un intervento di trasparenza e fiducia. Non si prescrive automaticamente un banner cookie senza un inventario delle tecnologie effettivamente usate.

## 4. Dati strutturati

Presente un unico JSON-LD aziendale, identico sulle 12 pagine e sintatticamente valido: nome, URL, telefono, email, P.IVA, Italia e Instagram. **`ProfessionalService` è deprecato nel vocabolario Schema.org**; questa è una questione del tipo, non un errore di parsing né prova di penalizzazione. [Schema.org — ProfessionalService](https://schema.org/ProfessionalService).

Preferire `Organization` con identificatore stabile e logo. Collegare `Service` alla pagina Matrimoni e all'azienda; `BreadcrumbList`, `ImageGallery`/`CollectionPage` e `ImageObject` ai progetti dove pertinenti. Il nodo LocalBusiness per la funzione Google richiede dati di sede: non inventare un indirizzo per soddisfare il validatore. Esempi con soli dati osservati in [schema.md](schema.md).

`VideoObject` ha senso per film principali realmente fruibili su pagine dedicate e con date/thumbnail verificabili; non trasformare il video decorativo di sfondo in una presunta watch page. Non promettere rich result FAQ a questa attività commerciale, né stelle autoreferenziali o uno schema speciale per comparire nelle risposte AI.

## 5. Prestazioni e immagini

**CWV pubblici, INP e punteggio Lighthouse: non disponibili.** Le misure locali sono effettuate su Next in sviluppo, CPU desktop, senza throttling, un campione per pagina/dispositivo e quattro secondi dopo load. Non permettono una conclusione sul75° percentile dei visitatori reali.

| Pagina | LCP locale desktop/mobile | CLS massimo osservato | Rischio di rete verificato |
|---|---|---:|---|
| Home | 1116 /1044ms | 0 | Showreel153.307.695byte, durata 221 s, autoplay sotto la hero |
| Portfolio | 464 /404ms | 0 | Hero59.401.717byte, durata 49 s, autoplay senza poster |
| Matrimoni | 1212 /1056ms | 0 | Due video completati per 8,96 MB prima dello scroll |
| Contatti | 148 /176ms | 0,01528 | Nessuna conclusione su INP durante l'intero wizard |

Le dimensioni dei video sono **dimensioni dei file interi dagli header**, non byte necessariamente trasferiti tutti al primo caricamento. Le somme delle richieste completate sottostimano gli stream ancora aperti. `preload="metadata"` non limita il download di un video che entra in autoplay.

Interventi: teaser brevi compressi e varianti mobile, poster immediato per la hero portfolio, caricamento di showreel/RomaFilm quando prossimi alla viewport, pausa fuori vista, rispetto di reduced-motion e risparmio dati. Budget 2–5 MB per un teaser è un punto di partenza da validare visivamente, non un requisito Google o un risparmio già ottenuto.

Le immagini sono in gran parte WebP e la hero home pesa circa 70 KB: buon risultato. Il codice usa diffusamente `unoptimized`; non vengono generate varianti `srcset` e `sizes` da solo non le crea. Generare derivati card/hero/thumb nella pipeline upload o usare un loader/CDN adeguato. Considerare il DPR mobile prima di definire un'immagine sovradimensionata.

Nessun `img` senza attributoalt nel crawl. Molte miniature hanno altvuoto perché il bottone è già nominato con `aria-label`; il dialog mostra l'alt descrittivo della fotografia. Non è corretto contare indiscriminatamente ogni altvuoto come errore di accessibilità. Per Google Immagini, valutare descrizione delle foto nel markup della griglia e didascalie/testo di contesto senza duplicare inutilmente gli annunci ai lettori di schermo.

Il portfolio attende Supabase con `no-store` a ogni richiesta. Valutare query ridotta, cache invalidabile alla pubblicazione e streaming della parte indipendente dai dati, senza esporre bozze. Non si attribuisce la differenza di TTFB al solo DB sulla base di due campioni. Riferimenti: [Web Vitals](https://web.dev/articles/vitals), [caricamento video](https://web.dev/articles/lazy-loading-video).

## 6. Mobile, visuale e JavaScript

Hero e CTA sono leggibili nelle schermate provate; nessun overflow orizzontale su home, matrimoni, portfolio e contatti. Il menu mobile espone Home, Matrimoni, Portfolio e Parliamone, coerenti con desktop. Lo stile tipografico e le sezioni rimosse restano rispettati nelle raccomandazioni.

Miglioramenti: area del bottone menu24×24 px da ampliare a44–48 px per ergonomia; WhatsApp sui Contatti mobile si sovrappone a un angolo della card Altro, senza coprire etichetta o Continua, da ricontrollare su tutti i passi. Non è una certificazione di conformità WCAG.

**Senza JavaScript, il testo home è nell'HTML ma alcune animazioni lo lasciano visivamente a opacity0**, incluso l'H1. Raccomandato fallback visibile e animazioni come miglioramento progressivo. Non dimostra assenza di indicizzazione: Google può renderizzare JavaScript e gli estrattori possono leggere HTML. Evidenze in [visual.md](visual.md) e [screenshot](screenshots/home-mobile.png).

## 7. GEO e citabilità

Il robots wildcard consente le pagine marketing ai principali crawler; non sono state accertate visite reali o policyIP/CDN. Il503 pubblico impedisce comunque di ottenere le normali pagine. **OAI-SearchBot riguarda la ricerca ChatGPT; GPTBot l'addestramento. Le scelte sono indipendenti.** [Documentazione OpenAI](https://developers.openai.com/api/docs/bots).

`llms.txt` locale404; quello pubblico non verificabile dietro503. È un complemento editoriale opzionale e a bassa priorità. Google dichiara che perAI Overviews / AI Mode valgono i normali requisitiSearch e non servono nuovi file AI o markup speciale. [Google — funzioniAI e siti](https://developers.google.com/search/docs/appearance/ai-features).

La preparazione migliora soprattutto con informazioni autonome e dimostrabili: definizione dell'azienda, servizi effettivi, area reale, condizioni operative e casi originali. Non esiste qui evidenza di una lunghezza universale di paragrafo che garantisca citazioni. Foto e video aiutano a mostrare esperienza, ma una rispostaAI ha bisogno anche del contesto testuale.

| Sistema | Cosa sappiamo | Cosa misurare dopo il rilancio |
|---|---|---|
| Google AI Overviews / AI Mode | FondamentaliSearch applicabili; stato pubblico 503 | Indicizzazione, query GSC e campione di risposte con fonti |
| ChatGPT Search | OAI-SearchBot non bloccato da robots | Presenza/citazioni su prompt registrati e referral qualificati |
| Perplexity | Nessun blocco specifico nel file | Risposte, fonti e variazione nel tempo su stesso paniere |
| Bing Copilot | Nessuna misurazione effettuata | IndicizzazioneBing e test controllati; IndexNow opzionale |

Non sono stati inventati punteggi di visibilità per piattaforma. Il55/100 è readiness locale. [Analisi GEO dettagliata](GEO-ANALYSIS.md).

## 8. Intenzione di ricerca, SEOlocale e reputazione

Campione esplorativo della query «videomaker matrimonio Roma film»: cinque siti letti presentano pagine di servizio con esempi di lavori, indicazioni territoriali e identità professionale; alcuni esplicitano le consegne. Sono [Tiberio](https://www.tiberiovideomaker.it/), [Marco Borrelli](https://www.marcoborrellifotografo.it/video-matrimonio-roma), [Simone Nunzi](https://www.simonenunzi.com/video-matrimonio-roma/), [Axinte Films](https://axintefilms.com/), [Momenti di Matrimonio](https://www.momentidimatrimonio.it/video-matrimoni-romantici/).

È un campione di ricerca generica, **non la top 10 Google certificata perRoma**, e non include volumi, posizioni, annunci/PAA/localpack verificati. Il 5/5 del campione suggerisce intento di scelta del fornitore. `/matrimoni` è il tipo di pagina adatto, ma deve aiutare a decidere con dettagli e prove. Roma è un'ipotesi di mercato da confermare: una directory associa il brand alla città, non è prova di sede.

Una scheda pertinente su [Matrimonio.com](https://www.matrimonio.com/proposte-originali/flight-p-r--e389679) mostra il brand, Roma e nessuna recensione nel contenuto osservato. Verificare proprietà/coerenza e profiloGoogle ufficiale; non affermare che l'azienda non abbia recensioni altrove. Nel campione non sono stati attribuiti con certezza profili Wikipedia/LinkedIn/YouTube: non significa inesistenza.

Common Crawl non ha restituito metriche utilizzabili; lo script può fermare la lettura prima del dataset completo. Questo non autorizza a dire zero backlink o dominio inesistente. Nessuna raccomandazione disavow. Crediti editoriali da location/partner per lavori reali sono preferibili a menzioni artificiali. [Dettaglio autorevolezza e limiti](authority-local.md), [SXO](sxo.md), [SEO locale](local.md).

## 9. Piano di misurazione

Al rilancio: verificare200, canonical, robots e sitemap sulla stessa release; validare i dati strutturati; sottoporre la sitemap a Search Console e ispezionarehome, matrimoni, portfolio e ciascun album. L'invio non garantisce indicizzazione.

Entro prima settimana: Lighthouse mobile/desktop su build produzione, almeno tre campioni e mediana; waterfall comprensivo delle richieste video aperte; test menu, gallery ewizard. Attivare misure LCP/INP/CLS di campo quando disponibili; CrUX può non avere copertura per un sito piccolo. Non sostituire INP con TBT.

Entro 30 giorni: baseline clic/impression/query/CTR per pagina e dispositivo, lead dal modulo e contatti WhatsApp tracciati senza inviare dati personali agli analytics. Per GEO, paniere di 10–20 prompt pertinenti, data/modello/area/risposta/fonti registrati, ripetizione periodica e distinguere brandmention da citazione conlink. Confrontare periodi compatibili con stagionalità, non promettere incrementi percentuali prima di una baseline.

## Allegati ed evidenze

- [Piano operativo prioritario](ACTION-PLAN.md)
- [Tecnico](technical.md), [contenuti](content.md), [schema](schema.md), [sitemap](sitemap.md)
- [Prestazioni](performance.md), [visuale](visual.md), [GEO](GEO-ANALYSIS.md), [SXO](sxo.md), [locale](local.md), [autorevolezza](authority-local.md)
- [Crawl 12 URL](evidence/local-crawl.json), [misure performance](evidence/performance-browser.json), [misure visuali](evidence/visual.json), [Common Crawl](evidence/commoncrawl.json)
- Screenshot: [home desktop](screenshots/home-desktop.png), [home mobile](screenshots/home-mobile.png), [matrimoni](screenshots/matrimoni-mobile.png), [portfolio](screenshots/portfolio-mobile.png), [contatti](screenshots/contatti-mobile.png), [menu](screenshots/mobile-menu.png).

Limiti: contenuti pubblici completi non osservabili durante la manutenzione; dati locali non equivalenti a una release pubblicata; nessuna Search Console/GA4/GBP autenticata; nessuna misura reale di INP, posizione o citazioni AI; nessuna verifica delle qualifiche/diritti delle foto tramite documenti; nessun audit legale o di sicurezza end-to-end. Le raccomandazioni restano concrete e verificabili senza attribuire ai dati mancanti un esito positivo o negativo.

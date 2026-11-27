# Analisi GEO — Flight P.R.

Data: 27 novembre 2026. Ambito: dominio pubblico `https://flightpr.it/`, applicazione locale `http://localhost:3000/`, HTML iniziale e sorgenti correnti. La produzione è in manutenzione intenzionale con HTTP 503; il locale non viene considerato già pubblicato.

## Esito

**Preparazione GEO della versione locale: 55/100**, indice editoriale euristico, non misura di citazioni o posizionamento nei motori AI. **Visibilità effettiva su ChatGPT, Google AI Overviews, Perplexity e Bing Copilot: non misurata.** Non sono disponibili test AI ripetuti, un dataset di prompt o dati di referral/ricerca.

| Dimensione | Peso | Valutazione locale | Motivazione |
|---|---:|---:|---|
| Citabilità | 25% | 35/100 | Testi evocativi; pochissime risposte autonome su deliverable, condizioni, tempi e casi reali |
| Struttura e leggibilità | 20% | 70/100 | Un H1 per pagina e gerarchia leggibile; titoli spesso metaforici, FAQ utili assenti |
| Contenuti multimodali | 15% | 80/100 | Foto e video originali contestuali; spiegazioni dei progetti e metadati media incompleti |
| Autorità ed entità | 20% | 35/100 | Nome, telefono, email, P.IVA e Instagram coerenti nel sito; team, prove e validazione esterna limitati |
| Accessibilità tecnica | 20% | 65/100 | SSR dei testi e robots permissivo; canonical album errati, llms locale assente; produzione 503 |
| **Totale ponderato** | **100%** | **54,75 → 55/100** | Solo preparazione locale, non performance pubblica |

La disponibilità pubblica è un prerequisito trasversale: non ha senso interpretare questo punteggio come probabilità di essere citati mentre il contenuto risponde 503.

## Accesso dei crawler AI

Il `robots.txt` pubblico e quello locale hanno un unico gruppo `User-Agent: *`, `Allow: /`, esclusioni per `/portfolio/demo-`, `/intranet`, `/api/`, `/t/`. Non risultano gruppi specifici per i bot seguenti. La tabella descrive il permesso del file, non dimostra visite reali né autorizzazioni CDN/IP.

| Agente | Permesso robots per pagine marketing | Ruolo / limite |
|---|---|---|
| Googlebot | Consentito | Ricerca Google, comprese le funzioni AI governate dalle normali regole Search |
| OAI-SearchBot | Consentito dal wildcard | Ricerca di ChatGPT; la risposta pubblica 503 impedisce attualmente l’acquisizione dei contenuti normali |
| GPTBot | Consentito dal wildcard | Raccolta per addestramento; abilitarlo non è requisito per apparire in ChatGPT Search |
| ChatGPT-User | Nessun blocco specifico | Fetch su richiesta dell’utente; non è il bot che determina l’inclusione in Search |
| ClaudeBot | Consentito dal wildcard | Nessuna prova che il permesso produca citazioni; distinguere eventuali agenti di ricerca/user-fetch secondo documentazione Anthropic prima di cambiare policy |
| PerplexityBot | Consentito dal wildcard | Nessuna prova di visita o di citazione acquisita |
| CCBot / anthropic-ai / cohere-ai / Bytespider | Nessun blocco specifico | La politica di raccolta/addestramento è una scelta distinta dagli obiettivi di visibilità |

**Non aggiungere regole Allow duplicate come presunto miglioramento di ranking.** Se si vuole separare ricerca da addestramento, definire una policy esplicita per ciascun agente e mantenere protette le aree private. Robots non sostituisce autenticazione o autorizzazione.

Fonti primarie: [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features), [OpenAI: Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots).

## llms.txt e licenze

- `http://localhost:3000/llms.txt`: **404 reale**. Nessun file locale rilevato.
- `https://flightpr.it/llms.txt`: **503 manutenzione**. Non si può concludere che manchi nella release pubblica dietro il blocco.
- Nessuna direttiva `License` o riferimento RSL nel robots osservato; nessuna implementazione rilevata nei sorgenti esaminati. Questo non determina i diritti sulle fotografie o sui testi e non è un errore di indicizzazione.
- Un futuro `llms.txt` può offrire un riepilogo editoriale con link canonici e fatti verificati, ma è **opportunità bassa**, successiva a disponibilità, canonical e contenuti. Google dichiara che non servono nuovi file AI né uno schema speciale per le proprie funzioni AI. Non promettere benefici di citazione da questo file.

## SSR e dipendenza JavaScript

Il crawl delle **12 URL pubbliche locali** trova H1, testi principali, metadati e JSON-LD nell’HTML iniziale. Le sei schede album sono link `<a>` navigabili dal portfolio. Questo è favorevole ai sistemi di estrazione che non eseguono JavaScript.

La descrizione completa di un servizio deve però restare nel testo server, anche quando il design usa scorrimento, slider o animazioni. Il modulo contatti espone inizialmente il solo primo passo: normale per una conversione guidata, ma non deve essere la sola fonte delle informazioni sull’azienda. I counter SSR separano numeri e simboli; spiegare il perimetro dei numeri quando vengono usati come prova.

Gli album hanno tutti canonical verso la homepage: la loro scoperta tecnica è possibile, ma il segnale di consolidamento contraddice l’obiettivo di far emergere i singoli progetti. La sitemap locale non include gli album. La produzione risponde 503 e non offre al momento gli stessi contenuti del crawl locale.

## Citabilità dei passaggi

Il problema non è raggiungere una soglia artificiale di parole: non è dimostrata una lunghezza universale che garantisca citazioni. Conta rispondere in modo autonomo a una domanda reale con informazioni verificabili.

| Pagina / passaggio | Cosa è già utilizzabile | Cosa manca |
|---|---|---|
| Home: fotografia, film e riprese aeree per matrimoni e altri eventi | Definizione sintetica dell’offerta e delle occasioni | Base operativa/aree effettive, processi e risultati con prove |
| Home: servizi Fotografia, Video, Drone, Eventi | Categorie leggibili in HTML | Deliverable e limiti specifici; differenze utili per scegliere |
| Matrimoni: quattro fasi dal contatto alla consegna | Processo esplicito e scansionabile | Cosa viene consegnato, modalità e tempi reali, opzioni, gestione trasferte e backup |
| Home: 25+ matrimoni, 220+ feste, 20+ eventi · 2025 | Dati potenzialmente distintivi e datati | Perimetro e riscontro interno documentato; chiarire se eventi distinti o categorie sovrapposte |
| Home/matrimoni: operatori ENAC/EASA, standard RAI | Potenziale evidenza di competenza | Qualifica precisa e verificabile; evitare formulazioni che suggeriscano approvazioni non provate |
| Sei album: circa 31–37 parole grezze nel main | Occasione, titolo, foto e didascalia | Obiettivo, contesto, contributo del team e risultato reale; foto sole non spiegano il caso |

Conteggi grezzi da HTML iniziale, comprendenti etichette UI e CTA; non sono valutazioni automatiche di qualità. Portfolio ha circa 68 parole nel main: è legittimo che un indice sia breve, ma ogni progetto deve avere un contesto autonomo.

### Esempio di risposta già sostenuta dalle informazioni attuali

> Flight P.R. realizza fotografia, film e riprese aeree per matrimoni, feste private, eventi e conferenze. Il team segue il racconto con fotografia e video e integra il drone secondo le esigenze del progetto. Per richiedere un preventivo è possibile compilare il modulo contatti, scrivere a info@flightpr.it oppure contattare il numero +39 371 399 1692.

Esempio di riformulazione editoriale, **non applicato al sito**. Non introduce una sede, prezzi, tempi o garanzie non confermati. Per i matrimoni aggiungere risposte brevi, approvate dal team, alle domande su contenuti consegnati, tempi, copertura della giornata, trasferte e fattibilità del drone. Non trasformare un’affermazione generica sulla certificazione in consulenza normativa.

Per gli album, modello di scheda da compilare solo con fatti confermati: occasione e luogo pubblicabile → esigenza del cliente → servizi effettivamente svolti → scelta creativa → risultato/consegna → crediti e autorizzazioni. Non inventare nomi dei clienti o location, né rendere pubblici dettagli privati.

## Autorità, marchio e segnali esterni

Nel sito sono osservabili il nome Flight P.R. / Flight Personal Recording, telefono, email, P.IVA e link a Instagram. Il JSON-LD globale contiene `ProfessionalService`, areaServed Italia e sameAs Instagram; manca un identificatore stabile dell’entità. Il rapporto schema analizza il tipo e le opportunità in dettaglio.

Una scheda esterna [Flight P.R. su Matrimonio.com](https://www.matrimonio.com/proposte-originali/flight-p-r--e389679) è emersa dalla ricerca pubblica e mostra Roma e assenza di recensioni nel contenuto osservato. È un segnale di presenza, non verifica ufficiale dell’identità, della sede o di recensioni mancanti su altre piattaforme. Controllare titolarità e coerenza prima di collegarla nel sito o in sameAs. Non importare il prezzo della directory come listino ufficiale.

| Canale | Esito della presente analisi |
|---|---|
| Instagram | Link esplicito dal sito; attività, follower e titolarità non verificati qui |
| Matrimonio.com | Scheda omonima pertinente trovata; dati da confermare con titolare |
| Google Business Profile | Nessun accesso all’account o identificativo verificato; non si dichiara assente |
| YouTube, LinkedIn, Wikipedia, Reddit | Nessun profilo ufficiale attribuito con certezza nel campione di ricerca; non equivale a inesistenza |
| Backlink / menzioni complessive | Nessun dataset esaustivo; nessun dato affidabile su DA, link tossici o quota di citazioni AI |

Priorità a profili ufficiali autentici, collaborazioni con location e fornitori con crediti reali, casi originali e recensioni richieste ai clienti in modo trasparente. Non suggerire la creazione di Wikipedia o menzioni artificiali come requisito GEO.

## Indicazioni per piattaforma

Non vengono inventati punteggi distinti di visibilità: senza dataset di query e verifiche ripetute sarebbero falsa precisione.

| Piattaforma | Stato misurabile oggi | Azioni pertinenti |
|---|---|---|
| Google AI Overviews / AI Mode | Inclusione effettiva non verificata; produzione 503 | Disponibilità 200 al rilancio, pagine indicizzabili, canonical corretti, testo utile e prove, verifica Search Console |
| ChatGPT Search | OAI-SearchBot permesso da robots; citazioni non misurate | Accessibilità pubblica, entità coerente, casi con fatti e risposte autonome; separare policy GPTBot |
| Perplexity | Bot non bloccato dal file; citazioni non misurate | Stessi contenuti verificabili e fonti esterne attendibili; testare poi un paniere di prompt registrato |
| Bing Copilot | Stato Bing index non verificato | Bing Webmaster Tools, canonical/sitemap, contenuti e segnali aziendali; IndexNow opzionale, non garanzia |

## Le cinque azioni a maggior impatto

| Ordine | Azione | Priorità | Impegno indicativo | Verifica di riuscita |
|---:|---|---|---|---|
| 1 | Concludere manutenzione e pubblicare la release verificata al momento del lancio | Critica se il sito deve già essere pubblico | Dipende dalla release; verifica tecnica 1–2 ore | URL marketing 200 con contenuti previsti; robots/sitemap coerenti |
| 2 | Canonical self-referencing e descrizioni/copertine specifiche dei sei album; sitemap con soli URL pubblicati indicizzabili | Alta | 2–4 ore | HTML, sitemap e schede corrispondono; nessun album canonico alla home |
| 3 | Inserire contesto originale nei casi portfolio e risposte concrete in matrimoni senza appesantire la home | Alta | 1–2 giorni con raccolta dati | Ogni caso risponde a chi/cosa/come/risultato con fatti approvati |
| 4 | Rendere verificabili team, qualifiche, numeri e profili aziendali; completare testi di fiducia | Alta | 1–3 giorni, dipende dai documenti | Nessun claim non supportato; contatti e identità coerenti su proprietà ufficiali |
| 5 | Collegare entità e contenuti con JSON-LD pertinente e avviare misurazione query/referral | Media | 0,5–1 giorno | Schema valido e coerente, baseline documentata; niente citazioni o rating inventati |

Stime di lavoro orientative, non preventivi. `llms.txt` viene dopo queste attività e non richiede una nuova sezione visiva. Le modifiche di contenuto possono essere concentrate in pagine esistenti e album: non è necessario ripristinare Chi siamo/Eventi o le sezioni home rimosse dall’utente.

## Piano di misurazione

1. Dopo il rilancio, fissare 15–20 domande italiane pertinenti a servizi, casi e marchio, distinguendo query branded e non branded; aggiungere Roma solo se la base/area viene confermata.
2. Registrare data, piattaforma, prompt, eventuale località, URL citate e risposta; ripetere a cadenza regolare con contesto comparabile. Le risposte AI possono variare e non sono classifiche universali.
3. Collegare Search Console e Bing Webmaster Tools per indicizzazione e query; analizzare referral e conversioni del modulo/WhatsApp con una soluzione effettivamente configurata e coerente con le preferenze di consenso.
4. Misurare lead qualificati, URL indicizzate e citazioni osservate come indicatori separati; non attribuire miglioramenti causali al solo llms.txt o schema.

## Evidenze e limiti

- `evidence/local-crawl.json` e HTML salvati: 12 pagine pubbliche uniche, crawl che rispetta robots e non accede alle aree private.
- `evidence/public-robots-geo.txt`: robots pubblico.
- `evidence/llms-live-headers.txt`: risposta 503; `evidence/llms-local-headers.txt`: risposta 404.
- Produzione in manutenzione; nessun confronto byte-per-byte tra sito pubblico normale e locale possibile.
- Nessuna garanzia di indicizzazione, posizionamento o citazione; nessun test AI live attribuito alla presente analisi.
- Le affermazioni della skill su lunghezza ideale universale, correlazioni di brand e ruolo di GPTBot non sono trattate come fatti accertati: le raccomandazioni qui seguono evidenze del sito e documentazione primaria.

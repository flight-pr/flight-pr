# Audit dei contenuti — Flight P.R.

Data: 27 novembre 2026. Ambito: versione locale `http://localhost:3000`, resa con Chrome/Playwright, e sorgenti del repository. Le evidenze seguenti **non descrivono una produzione verificata**: la prima richiesta a `https://flightpr.it/` ha restituito 503 nel controllo del coordinatore. Non sono stati modificati contenuti o funzionalità del sito.

## Valutazione editoriale

**Qualità dei contenuti: 54/100. Prontezza alla citazione AI dei contenuti: 36/100.** Sono valutazioni di audit basate sui criteri sottostanti, non metriche Google, stime di ranking, probabilità di citazione o risultati di test nei motori AI. Confidenza media: buona evidenza dei contenuti propri, reputazione esterna non misurata.

| Dimensione E-E-A-T | Valutazione editoriale /100 | Peso | Evidenza |
|---|---:|---:|---|
| Esperienza | 72 | 20% | Sei album con fotografie specifiche, matrimonio in villa, sfilata/backstage RomaSposa, sequenza del lavoro matrimoniale. Mancano contesto, incarico e risultati attribuibili per ogni progetto. |
| Competenza | 52 | 25% | Fotografia, film, drone e processo descritti; menzione ENAC/EASA. Mancano identità professionali, responsabilità e prove delle qualifiche dichiarate. |
| Autorevolezza | 30 | 25% | Instagram collegato; RomaSposa documentato visivamente. Nessuna prova verificata di riconoscimenti, citazioni o partnership; profilo backlink non disponibile in questo sottoaudit. Il 30 segnala evidenza insufficiente, non assenza dimostrata di reputazione. |
| Affidabilità | 58 | 30% | Email, telefono, partita IVA, contatti alternativi e informativa sui dati del modulo presenti. Policy ancora dichiarate placeholder; claims e statistiche non contestualizzati. |

E-E-A-T ponderato: **52/100** (72×0,20 + 52×0,25 + 30×0,25 + 58×0,30 = 52,3).

Punti di forza: voce riconoscibile e coerente, lettura semplice, fotografie pertinenti, inviti all'azione chiari, collegamenti reali fra home, matrimoni e album. Nessun segnale osservato di keyword stuffing o produzione massiva di pagine. Non è possibile determinare l'origine AI di un testo dal suo stile: i limiti rilevati riguardano specificità e prove, non presunta paternità.

## Inventario e metadati resi

Conteggio approssimativo delle parole del `main` al primo caricamento, senza menu/footer, script e nodi `aria-hidden`; separati i blocchi DOM. Sono inclusi titoli e pulsanti. Didascalie mostrate solo dopo interazioni possono non essere conteggiate; le tre cifre dei counter sono esposte con aria-label anziché contate come testo. Questi numeri misurano copertura, **non un requisito numerico di Google**.

| URL locale | Parole iniziali | Title (caratteri) | Description (caratteri) | Osservazione |
|---|---:|---:|---:|---|
| `/` | 237 | 56 | 110 | Offerta identificabile nel paragrafo hero; H1 interamente emozionale. |
| `/matrimoni` | 240 | 23 | 73 | Processo e linguaggio visivo presenti, informazioni pratiche insufficienti. |
| `/portfolio` | 61 | 23 | 66 | Archivio di sei album; introduzione minima. |
| `/contatti` | 45 | 22 | 98 | Primo passo del wizard, non intero flusso; brevità appropriata alla funzione. |
| `/portfolio/matrimonio-all-aperto` | 33 | 43 | 110 | Titolo specifico, nessun racconto del progetto. |
| `/portfolio/18-silvia` | 30 | 31 | 110 | Nome e occasione, nessuna descrizione autonoma. |
| `/portfolio/18-viola` | 33 | 30 | 110 | Nome e occasione, nessuna descrizione autonoma. |
| `/portfolio/50-compleanno` | 30 | 36 | 110 | Evento documentato solo visivamente. |
| `/portfolio/60-fabio` | 29 | 36 | 110 | Evento documentato solo visivamente. |
| `/portfolio/couture-sposa` | 35 | 35 | 110 | Non racconta sul posto il contesto RomaSposa descritto in Matrimoni. |
| `/privacy` | 78 | 28 | 110 | Placeholder esplicito; noindex presente nel sorgente. |
| `/cookie-policy` | 69 | 27 | 110 | Placeholder esplicito; noindex presente nel sorgente. |

Tutti i dodici documenti campionati hanno un solo H1. Le home/service headings seguono H1→H2→H3; non rilevata una necessità di cambiare il carattere tipografico o il titolo hero per correggere questi aspetti. Title brevi non costituiscono automaticamente un errore: qui il problema è la poca descrittività rispetto al servizio. Le lunghezze dei meta non sono limiti rigidi e Google può riscrivere gli snippet.

### Problema prioritario: metadati degli album

Le sei pagine album mostrano canonical **`https://flightpr.it/`**, non l'URL dell'album, e la stessa description generica della homepage. Verifica browser e sorgenti: `app/portfolio/[slug]/page.tsx:11` restituisce solo `title`; `app/layout.tsx:14-17` trasmette description, canonical e social metadata globali. Canonical errato: priorità alta, perché comunica un'intenzione di consolidamento verso la home; non prova da solo che Google abbia escluso gli album.

Le description ripetute non sono una penalità automatica, ma privano gli album di riassunti distintivi. Anche Open Graph/Twitter ereditano contenuti generici. Impostare canonical autonomo, description del progetto, immagine di copertina e titolo social per album. Esempio provvisorio, senza inventare luogo o nomi: «Matrimonio all’aperto: il reportage Flight P.R. fra cerimonia in giardino, ricevimento a bordo piscina e festa serale. Sfoglia la selezione fotografica.»

## Lacune editoriali e azioni

### Alta — informazioni necessarie per scegliere il servizio

`/matrimoni` descrive l'atmosfera e quattro fasi del lavoro, ma non chiarisce cosa viene consegnato, se foto/video/drone sono combinabili, modalità di accesso agli album, tempi di consegna, copertura della giornata, gestione delle trasferte, disponibilità, backup e condizioni delle riprese aeree. Non occorre pubblicare prezzi non definiti o promesse non sostenibili: inserire solo risposte approvate e reali, anche brevi, nei moduli esistenti. Obiettivo: rispondere alle obiezioni prima della richiesta di preventivo.

La soglia indicativa della skill (home 500 parole, servizi 800) suggerisce un controllo di copertura; **non raccomandiamo di allungare a quelle cifre**. Mancano informazioni utili concrete, non parole in sé. Le fotografie sono parte sostanziale del valore e un album breve può soddisfare l'intento di visione.

### Alta — album senza scheda del progetto

`app/portfolio/[slug]/page.tsx:29-37` espone occasione, titolo, conteggio foto, istruzione generica e CTA identica. Inserire per ciascun album un breve testo autentico e una scheda: occasione, periodo se pubblicabile, location/area se autorizzata, incarico del team, approccio, servizi realizzati e link al servizio pertinente. Per esempio, per il matrimonio già documentato si possono descrivere cerimonia all'aperto e ricevimento a bordo piscina; non dedurre data, location commerciale, persone o clienti dalle sole foto.

Queste schede devono essere modificabili nell'intranet insieme agli album. Differenziare contenuti dalla reale esperienza, senza template con solo il nome cambiato. Le fotografie e i relativi alt sono già distinti: non definire gli album «duplicati identici» solo perché condividono CTA e struttura.

### Alta — trasparenza e prove

Le due pagine legali recano «Placeholder da validare» (`app/privacy/page.tsx:3`, `app/cookie-policy/page.tsx:3`). Completarle con dati effettivi e testi approvati, soprattutto perché il modulo raccoglie richieste e le salva nel database. È una lacuna osservabile di trasparenza; questo sottoaudit non esprime un parere legale né prescrive un banner senza un inventario delle tecnologie effettivamente presenti.

La home dichiara «operatori certificati ENAC/EASA» e «standard RAI» (`app/home-original-sections.tsx:42-44`). Specificare titoli/abilitazioni effettivi e cosa significhi precisamente il riferimento RAI, con prove pubblicabili quando disponibili. Il copy non dimostra un rapporto commerciale con RAI: evitare che venga interpretato come certificazione o partnership se non documentata.

Le statistiche 25+ matrimoni, 220+ feste, 20+ eventi sono esplicitamente riferite al 2025 (`app/home-original-sections.tsx:31-33`). Il 2025 è una data dichiarata, non un errore di aggiornamento nel 2026. Aggiungere definizione e perimetro: eventi distinti? servizi effettuati dal team? Dati amministrativi verificabili? Aggiornare solo quando esiste un nuovo dato reale; non sostituire meccanicamente l'anno.

### Media — identità e area di servizio

L'entità è comprensibile da brand, footer e schema, ma le persone e i ruoli del team non sono pubblicamente descritti nei contenuti attivi. Integrare una breve frase di identità/competenza in un blocco già presente o nel footer; non è necessario ripristinare la pagina «Chi siamo», che è stata rimossa intenzionalmente. Aggiungere sede/area operativa solo dopo verifica: «tutta Italia» è presente, RomaSposa è un evento, non prova di sede a Roma.

### Media — title e snippet più descrittivi

Proposte editoriali da approvare:

- `/matrimoni`: «Fotografia, video e drone per matrimoni | Flight P.R.»
- `/portfolio`: «Portfolio fotografico: matrimoni, feste e moda | Flight P.R.»
- Homepage: conservare title già descrittivo e H1 visivo; il primo paragrafo può spiegare con precisione l'agenzia e il ciclo ideazione→post-produzione, se riflette l'offerta attuale.
- `/contatti`: il title attuale è chiaro; una description più informativa può menzionare richiesta di disponibilità e preventivo senza promettere tempi di risposta non definiti.

Non aggiungere città o qualifiche per intercettare query se non supportate. Non reintrodurre sezioni, titoli o voci di menu già rimossi.

### Media — collegamenti e architettura semantica

La home collega matrimoni, portfolio, contatti e un album feste; Matrimoni collega matrimonio in villa e Couture sposa; il portfolio collega tutti e sei gli album. Non sono orfani nel campione. Manca un collegamento contestuale dagli album al servizio corrispondente, oltre ai link della navigazione e alla CTA generale. Aggiungerlo quando esiste una destinazione pertinente. Una futura pagina di servizio eventi/enterprise è un'opportunità di copertura, non una richiesta di ripristinare ora `/eventi`.

«Scopri i matrimoni», «Sfoglia l’album del matrimonio in villa» e «Sfoglia l’album Couture sposa» sono ancore comprensibili. «Apri album» ripetuto non crea da solo ambiguità: è nella card che contiene titolo e occasione.

## Leggibilità e freschezza

Indicatore italiano usato: Gulpease = 89 + (300 × frasi − 10 × lettere) / parole. Sull'estrazione iniziale del `main` risultano home **61,1**, Matrimoni **61,8**, portfolio **57,9**. Valori orientativi: frasi brevi, titoli, etichette e segmenti dinamici distorcono la misura; non usare valori di wizard/album/policy per confrontare la difficoltà della prosa. Non è stata applicata la formula inglese Flesch all'italiano. Nessuna raccomandazione di aumentare densità keyword a una percentuale fissa.

La lettura è prevalentemente semplice. Il limite è la genericità di formule quali «cura cinematografica», «storie autentiche», «ricordi senza tempo» quando non accompagnate da dettagli concreti. Conservare il tono del brand e accostare una prova o una informazione operativa.

Le pagine servizio non necessitano per forza di una data editoriale visibile. Gli album beneficiano di anno/contesto dell'incarico, se autorizzati; i dati numerici beneficiano del perimetro temporale già in parte presente. Non inventare «aggiornato oggi» per un vantaggio SEO.

## Prontezza GEO dei contenuti

Il sito offre molta prova visiva, ma poche affermazioni autonome citabili che rispondano a domande di acquisto. Per migliorare l'estraibilità:

1. Frase fattuale iniziale: chi è Flight P.R., cosa produce, per chi e in quale area effettiva.
2. Risposte brevi a domande reali sul servizio, con condizioni verificabili e senza garanzie di risultato.
3. Schede progetto originali e attribuibili, collegate agli album e ai servizi.
4. Prove per qualifiche e statistiche, identità coerente fra sito e profili esterni reali.
5. Rendere tali fatti visibili nel testo HTML; lo schema deve descriverli, non sostituirli.

Non è stata misurata la presenza del brand nelle risposte ChatGPT/Perplexity/Gemini, quindi non è possibile affermare «non viene citato». Questo punteggio misura preparazione editoriale, non visibilità AI effettiva.

## Validazione e limiti

Campione: 12 URL locali, resi con Chrome via Playwright, metadata verificati nel DOM, confronto con sorgenti attivi. Dati di estrazione temporanei: `/private/tmp/flight-pr-ui-test/content-audit.json`. Nessuna Search Console, analytics, intervista clienti, verifica amministrativa delle statistiche o verifica delle qualifiche effettuata in questo sottoaudit. Nessun riempimento automatico, pubblicazione o modifica del sito.

# Audit SEO locale — Flight P.R.

27 novembre 2026. Integrazione specialistica basata sulle 12 URL locali acquisite in `evidence/local-crawl.json`, sul markup e sulla ricognizione esterna documentata in `authority-local.md`. Il sito pubblico è in manutenzione 503. Nessuna modifica applicativa o al Business Profile.

## Tipo di attività e copertura

**Agenzia di fotografia, produzione video e riprese aeree; modello compatibile con attività ad area di servizio (SAB), da confermare con la proprietà.** Il sito illustra lavori svolti nelle location dei clienti e dichiara Italia come area servita; non espone una sede visitabile né un indirizzo. Non è classificabile come ristorante, sanità, legale, edilizia, immobiliare o automotive. L'assenza di indirizzo e mappa non è da sola un errore per un'attività che non riceve clienti in sede.

La scheda Matrimonio.com individuata associa il nome a Roma. Non basta a dimostrare sede, disponibilità locale attuale o identità della ragione sociale. RomaSposa è un evento documentato, non una prova di domicilio aziendale.

## NAP e contatti: confronto delle fonti

| Fonte | Nome | Indirizzo/area | Telefono | Esito |
|---|---|---|---|---|
| Homepage/footer locale | Flight P.R.; Flight Personal Recording | Nessun indirizzo | +39 371 399 1692 | Coerente |
| Contatti locale | Identità visiva Flight P.R. | Nessun indirizzo | +39 371 399 1692 | `tel:` e WhatsApp stesso numero |
| JSON-LD globale | Flight P.R. — Flight Personal Recording | `areaServed: Italia`, nessun `address` | +39 371 399 1692 | Coerente nel campione |
| Business Profile Google | Non acquisito | Non acquisito | Non acquisito | Non verificabile |
| Scheda Matrimonio.com | Flight P.R. | Roma, attribuzione da riconciliare | Non confrontato in questo sottoaudit | Citazione candidata, non identità certificata |

Email `info@flightpr.it` e P.IVA `IT18244501005` sono presenti nel nodo azienda e coerenti con i dati del sito. Non è una verifica fiscale/camerale. I meta tag non forniscono ulteriori informazioni di sede.

## Business Profile e recensioni

Nel campione non sono stati identificati Place ID, mappa incorporata o widget di recensioni Google. Il sito contiene immagini di lavori reali, ma non dimostra proprietà, categorie, orari o stato di verifica del Business Profile. Non è corretto concludere che il profilo non esista.

La scheda Matrimonio.com letta nella ricognizione centrale mostrava nessuna recensione; questo descrive soltanto quel portale in quel momento. Rating Google, totale recensioni Google, frequenza di acquisizione e percentuale di risposta del titolare sono **non disponibili**. Nessuna valutazione aggregata è stata inventata o proposta nello schema.

**Punteggio SEO locale complessivo: non determinabile.** Le dimensioni previste dalla skill dipendono per almeno il 45% da Business Profile e reputazione non osservati. Trattarli come zero produrrebbe un punteggio ingannevole.

| Dimensione | Peso | Stato dell'evidenza |
|---|---:|---|
| Business Profile | 25% | Non verificato |
| Recensioni e reputazione | 20% | Un portale, Google non verificato |
| On-page locale | 20% | Contatti coerenti; copertura geografica poco precisa |
| NAP/citazioni | 15% | Coerenza interna verificata, esterna parziale |
| Schema locale | 10% | JSON valido, tipo da aggiornare, sede non disponibile |
| Link e autorevolezza locale | 10% | Evidenza insufficiente per una metrica |

Non è applicata alcuna soglia universale di numero recensioni o giorni senza recensioni: non è stata verificata una regola di ranking di questo tipo.

## Schema e pagine locali

`ProfessionalService` è deprecato nel vocabolario Schema.org; il rapporto `schema.md` propone `Organization` e servizi collegati finché non siano disponibili i dati reali per un nodo `LocalBusiness`. La mancanza di `address` impedisce di dimostrare la completezza richiesta dalla specifica funzione Google LocalBusiness, ma non impone di pubblicare un indirizzo privato o fittizio. `areaServed` non sostituisce quella proprietà.

Non ci sono pagine sede o una rete multi-location nel campione: doorway pages, percentuali di unicità geografica e store locator non sono applicabili. Non si propone una serie di pagine con il solo nome della città sostituito. Le pagine servizio e progetto possono includere luoghi effettivi e autorizzati senza trasformare ogni album in una landing di città.

## Azioni prioritarie

1. **Alta —** identificare e verificare il Business Profile realmente posseduto; controllare numero, dominio, stato e duplicati prima di creare nuovi profili.
2. **Alta —** chiarire con la proprietà sede operativa, ricevimento clienti e area di servizio; scegliere SAB o ibrido sulla realtà dell'attività.
3. **Alta —** riallineare nome, telefono e URL dei profili ufficiali e della scheda Matrimonio.com; controllare la categoria corrispondente ai servizi reali.
4. **Alta —** ripristinare l'accessibilità pubblica al lancio verificato: il 503 impedisce di consultare le pagine proposte ai clienti locali.
5. **Media —** descrivere area e trasferte nei contenuti esistenti, conservando i titoli e la struttura richiesti. Non aggiungere “Roma” finché non confermato.
6. **Media —** chiedere recensioni autentiche ai clienti senza incentivi né selezione preventiva per soddisfazione; documentare un processo di risposta.
7. **Media —** collegare profili verificati e riferimenti aziendali coerenti; aggiornare `sameAs` solo per entità equivalenti, non ogni menzione.
8. **Media —** aggiornare il grafo aziendale e collegare servizi/album con dati confermati, senza rating autoreferenziali o indirizzi inventati.
9. **Media —** sviluppare casi studio con location, incarico e risultati effettivi e ottenere, se pertinenti, crediti editoriali dai partner reali.
10. **Bassa —** valutare Bing Places e Apple Business Connect per la copertura utile al mercato; non privilegiare automaticamente BBB o directory statunitensi per un'agenzia italiana.

Per un'attività SAB, Google indica di nascondere l'indirizzo se non vi si ricevono clienti e di scegliere un'area precisa. L'area nazionale dei progetti non va copiata automaticamente nelle impostazioni locali del profilo. Riferimenti verificati: [Google — gestione area di servizio](https://support.google.com/business/answer/9157481), [Google — rappresentazione corretta dell'attività](https://support.google.com/business/answer/3038177).

## Limiti

Nessuna modifica a schede esterne; nessun dato autenticato GBP, griglia Maps, API DataForSEO, volume keyword, ranking locale o fonte completa di citazioni. Yelp/BBB non sono stati censiti e non si dichiara presenza o assenza. Il controllo backlink/Common Crawl resta inconclusivo come spiegato in `authority-local.md`. L'analisi descrive preparazione e verifiche da svolgere, non risultati di ranking né una promessa di visibilità AI.

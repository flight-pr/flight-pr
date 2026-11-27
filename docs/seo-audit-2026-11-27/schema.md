# Audit dati strutturati — Flight P.R.

Data: 27 novembre 2026. Perimetro: 12 URL pubbliche uniche della versione locale (`http://localhost:3000`), HTML iniziale salvato in `evidence/`. La produzione serve manutenzione HTTP 503: questi risultati descrivono il candidato al rilancio, non il markup attualmente utilizzabile dai motori sul sito pubblico.

## Rilevazione

Su tutte le 12 URL è presente **un solo blocco JSON-LD**, identico, emesso in `app/layout.tsx`. Nessun Microdata (`itemscope`/`itemprop`) o RDFa (`typeof`/`vocab`) negli HTML acquisiti. Il controllo riguarda HTML server; non è una validazione esterna Google Rich Results Test.

```json
{"@context":"https://schema.org","@type":"ProfessionalService","name":"Flight P.R. — Flight Personal Recording","url":"https://flightpr.it","email":"info@flightpr.it","telephone":"+39 371 399 1692","vatID":"IT18244501005","areaServed":"Italia","sameAs":["https://instagram.com/flight_pr"]}
```

## Validazione

| Controllo | Esito | Evidenza/implicazione |
|---|---|---|
| JSON sintatticamente valido | Pass | Parsing JSON di tutti i blocchi acquisiti riuscito |
| `@context` HTTPS | Pass | `https://schema.org` |
| Tipi di valore e URL assolute | Pass | Stringhe per nome/telefono/P.IVA/area; URL assolute per sito e sameAs |
| Nome, contatto e P.IVA | Presenti | Coerenti con footer e dati di contatto del sito; non è verifica camerale/fiscale |
| Tipo aggiornato | Da correggere, priorità media | Schema.org dichiara **deprecato `ProfessionalService`** per la confusione con `Service`. Non è un errore di parsing e non dimostra penalizzazioni. [Definizione ufficiale](https://schema.org/ProfessionalService) |
| Idoneità Google LocalBusiness | Non soddisfatta | Mancanza di `address`, proprietà obbligatoria insieme a `name` per la relativa funzione Google. `areaServed` non sostituisce l'indirizzo. [Requisiti Google](https://developers.google.com/search/docs/appearance/structured-data/local-business) |
| Identità collegabile | Incompleta | Nessun `@id` stabile; nessun logo nel grafo; non sono descritti WebSite/WebPage/servizi/progetti |
| Contesto della pagina | Assente | Album e pagina matrimoni hanno solo il nodo azienda globale |
| Date | Non applicabile | Nessun campo data da validare; non inventare date di pubblicazione |
| Placeholder nello schema | Assenti | Il blocco non contiene segnaposto |

Il fatto che l'entità sia ripetuta non costituisce di per sé un problema. Un `@id` coerente permette però di collegarla esplicitamente a servizi e pagine. L'assenza di un tipo opzionale non blocca l'indicizzazione. Lo schema non sostituisce il testo visibile e non garantisce rich result né citazioni AI.

## Priorità e opportunità

1. **Media — aggiornare l'entità aziendale**: preferire `Organization` con `@id`, logo e contatti verificati. Se una sede reale può essere pubblicata e confermata, valutare `LocalBusiness` con indirizzo; non inventare una sede per soddisfare un validatore. Google non impone proprietà obbligatorie per il suo schema Organization: suggerisce le informazioni pertinenti disponibili. [Documentazione](https://developers.google.com/search/docs/appearance/structured-data/organization)
2. **Media — descrivere il servizio matrimoni** con `Service` collegato all'azienda e alla pagina corretta. È semantica utile, non una funzione rich result autonoma garantita.
3. **Media — breadcrumb e pagine album**: `BreadcrumbList`, `ImageGallery`/`CollectionPage`, fotografie `ImageObject` con titolo, URL e didascalie reali. Prima risolvere canonical degli album e contenuto del progetto. Attribuzione/diritti delle foto solo quando accertati.
4. **Bassa — sito e contatti**: `WebSite` e `ContactPage` collegati allo stesso `@id` aziendale. Nessun `SearchAction` senza una ricerca interna realmente disponibile.
5. **Condizionata — VideoObject**: utile per film fruibili come contenuto principale su pagine dedicate, con titolo, miniatura e data originale di pubblicazione verificati. Non trattare lo sfondo decorativo della hero come una watch page; non aggiungere una data fittizia. [Requisiti video Google](https://developers.google.com/search/docs/appearance/structured-data/video)

Non raccomando `FAQPage` per ottenere rich result Google su questa attività commerciale, né `HowTo`, né stelle autoreferenziali. Le FAQ possono essere utili come testo visibile. Non vanno trasferite recensioni, valutazioni o prezzi da portali terzi senza verificare pertinenza e regole di markup.

## JSON-LD proposto, con soli dati osservati

Esempio per la homepage, da rivedere e implementare in un intervento successivo; nessuna modifica al sito effettuata durante l'audit.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://flightpr.it/#organization",
      "name": "Flight P.R.",
      "alternateName": "Flight Personal Recording",
      "url": "https://flightpr.it/",
      "logo": "https://flightpr.it/favicon.webp",
      "email": "info@flightpr.it",
      "telephone": "+393713991692",
      "vatID": "IT18244501005",
      "areaServed": "Italia",
      "sameAs": ["https://instagram.com/flight_pr"]
    },
    {
      "@type": "WebSite",
      "@id": "https://flightpr.it/#website",
      "url": "https://flightpr.it/",
      "name": "Flight P.R.",
      "inLanguage": "it-IT",
      "publisher": {"@id": "https://flightpr.it/#organization"}
    }
  ]
}
```

Esempio aggiuntivo esclusivamente su `/matrimoni`, insieme al nodo azienda o a un riferimento coerente:

```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://flightpr.it/matrimoni#service",
  "name": "Fotografia, film e riprese aeree per matrimoni",
  "url": "https://flightpr.it/matrimoni",
  "serviceType": "Fotografia e video per matrimoni",
  "areaServed": "Italia",
  "provider": {"@id": "https://flightpr.it/#organization"}
}
```

Esempio per breadcrumb della pagina già esistente `/portfolio/matrimonio-all-aperto`, da mostrare anche nella navigazione visibile:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type":"ListItem","position":1,"name":"Home","item":"https://flightpr.it/"},
    {"@type":"ListItem","position":2,"name":"Portfolio","item":"https://flightpr.it/portfolio"},
    {"@type":"ListItem","position":3,"name":"Matrimonio all’aperto","item":"https://flightpr.it/portfolio/matrimonio-all-aperto"}
  ]
}
```

Gli esempi sono JSON valido senza placeholder. Logo e percorsi provengono da `data/media.ts`, `data/projects.ts` e dalle URL del crawl. Prima del rilascio verificare che tutti gli asset siano pubblicamente accessibili, validare lo schema con Schema.org Validator e Google Rich Results Test, poi controllare le URL pubblicate con Search Console.

## Valutazione

**45/100, punteggio editoriale di completezza dello schema locale**, non una metrica Google. Rubrica: sintassi e valori 20/20; identità e contatti 15/20; aggiornamento del tipo 0/20; collegamento entità 5/20; copertura per pagina 5/20. Prestazioni e indicizzazione non incluse in questo punteggio. La produzione non è valutabile come sito editoriale finché restituisce 503.

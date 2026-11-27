# Sitemap e copertura — Flight P.R.

Verifica: 27 novembre 2026. Ambiti distinti: applicazione locale aggiornata e sitemap pubblica. Analisi eseguita sui dati condivisi `evidence/local-crawl.json`, `local-sitemap.xml`, `local-robots.txt`, sul sorgente `app/sitemap.ts` e su un GET della sitemap pubblica. Nessuna modifica applicativa.

## Esito

La sitemap locale è XML valido e raggiungibile, ma **non rappresenta correttamente il catalogo pubblicabile**: elenca due pagine noindex e omette tutti i sei album accessibili dal portfolio. La sitemap pubblica contiene ancora otto URL della release precedente, incluse Eventi e Chi siamo. Le pagine pubbliche sono attualmente in manutenzione 503: non si presume che il comportamento delle pagine locali sia già distribuito.

| Controllo | Esito | Evidenza |
|---|---|---|
| XML, namespace, URL assoluti HTTPS | Pass | Parsing XML locale riuscito, namespace Sitemap 0.9, sei URL unici. Documento pubblico con medesima struttura e otto URL. |
| Limite 50.000 URL/file | Pass | Sei URL locali, otto pubblici: nessuna necessità di sitemap index. |
| Riferimento in robots.txt | Pass | `Sitemap: https://flightpr.it/sitemap.xml`. |
| Status degli URL locali in sitemap | Pass | Tutti i sei restituiscono 200 nel crawl condiviso; nessun redirect rilevato fra questi. |
| Status delle pagine in produzione | Non valutabile come contenuti attivi | Homepage pubblica 503 e manutenzione applicata alle pagine pubbliche; nessun ricrawl ripetuto durante Retry-After. La sitemap stessa resta disponibile. |
| Esclusione noindex | Fail, alta | `/privacy` e `/cookie-policy` sono noindex ma incluse. |
| Canonical coerenti | Fail, alta | Le due policy ereditano canonical homepage. Gli album omessi hanno anch'essi canonical homepage: correggerli prima di inserirli. |
| Copertura album pubblicati | Fail, alta | Sei album nel crawl HTML, zero in sitemap. |
| Bozze e sezioni private | Pass attuale | Nessuna intranet, API, transfer o bozza nel documento statico. Preservare l'esclusione nella futura generazione dinamica. |
| `lastmod` attendibile | Fail, media | `app/sitemap.ts` assegna `new Date()` a ogni URL, non la modifica effettiva del contenuto. |
| `priority` e `changefreq` | Informazione | Presenti; Google li ignora. Sono campi opzionali del protocollo, non errori XML. |
| Location page quality gate | Non applicabile | Nessun insieme di pagine città/località rilevato; non si attivano le soglie 30/50 pagine. |

## Pagine mancanti ed eccedenti

Album pubblicati e collegati nell'HTML locale, assenti dalla sitemap:

- `/portfolio/18-viola`
- `/portfolio/matrimonio-all-aperto`
- `/portfolio/couture-sposa`
- `/portfolio/18-silvia`
- `/portfolio/50-compleanno`
- `/portfolio/60-fabio`

Questi album non sono orfani nel campione: il portfolio li collega. L'assenza dalla sitemap, da sola, non impedisce il crawl. Il canonical homepage è un problema distinto e più importante da correggere insieme alla copertura.

URL da escludere dalla sitemap locale: `/privacy`, `/cookie-policy`, mantenendo le pagine e i collegamenti accessibili agli utenti. Sono 200, non URL rotti; l'incoerenza è la loro dichiarazione noindex. Non suggeriamo di modificare questa scelta solo per far passare il controllo.

La sitemap pubblica contiene inoltre `/eventi` e `/chi-siamo`, rimossi intenzionalmente nella versione locale. Dopo la distribuzione deve allinearsi all'architettura corrente; non occorre ripristinare le due pagine. La manutenzione pubblica impedisce di dedurre dal GET della sitemap quale sarebbe oggi il loro status senza manutenzione. I controlli locali separati riportano 404 coerenti con il ritiro.

Copertura del catalogo **inteso**, dopo la correzione dei canonical album: quattro pagine marketing più sei album = dieci URL candidati; attualmente solo quattro di questi dieci sono elencati, ossia 40%. Le due policy noindex sono extra rispetto a questo insieme. Non è una misura di copertura dell'indice Google: Search Console non è collegata.

## Azioni consigliate

1. Correggere i canonical dei sei album verso i rispettivi URL e arricchirne i metadati.
2. Generare sitemap con quattro pagine marketing e album effettivamente pubblicati; `lib/portfolio/server.ts` mostra già il filtro `status = published`. Non includere bozze, demo, URL privati, alias che reindirizzano o album rimossi.
3. Usare `updated_at` dell'album quando riflette una modifica sostanziale; per pagine statiche conservare una data reale verificata oppure omettere `lastmod` se non disponibile. Date uguali sono ammissibili quando corrispondono davvero alla stessa modifica: qui il problema è il valore rigenerato dal codice.
4. Mantenere URL HTTPS canonici e deduplicati, escape XML e invalidazione della sitemap dopo pubblicazione/cambio slug. Se uno slug cambia, elencare soltanto la destinazione finale; valutare redirect del precedente URL quando pertinente.
5. Dopo il lancio, richiedere una sola volta ogni URL della nuova sitemap, verificare 200, canonical autonomo e assenza di noindex; inviarla a Search Console e controllare gli esiti nel tempo.

Non serve dividere una sitemap così piccola per album/immagini né introdurre sitemap index. Un'eventuale estensione immagini può essere valutata successivamente, dopo disponibilità, canonical e contenuti.

Riferimento: [Google — Creare e inviare una sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). La sitemap propone URL canonici ai motori, ma non garantisce indicizzazione.

## Limiti

Crawl locale di **12 URL uniche**, completato esaurendo la coda dei link pubblici scoperti, con limite configurato di 500 pagine: non sono state visitate 500 pagine. Si rispettano le esclusioni robots. Nessuna prova di traffico, ranking, indicizzazione o stato di tutte le destinazioni pubbliche è ricavata dal locale. Nessuna configurazione remota o contenuto modificato.

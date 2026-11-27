# Interventi SEO e GEO implementati

27 novembre 2026. Modifiche applicate al progetto Flight P.R. e migrazione applicata al database Supabase collegato. **Il sito non è stato pubblicato durante questo intervento e la manutenzione remota non è stata disattivata.** Il rapporto del 27 novembre nella cartella `seo-audit-2026-11-27` resta la baseline precedente alle correzioni, non una descrizione dello stato attuale del codice.

## Completato

| Area | Risultato |
|---|---|
| Copy | Testi applicati a home, Matrimoni, Portfolio, sei album e pagine informative; title, description e social metadata specifici. Raccolta in [SEO-COPY.md](SEO-COPY.md) |
| Identità | Flight P.R. di Simone Angelini, Viale Bruno Pelizzi 163, 00173 Roma; dati forniti direttamente dal titolare e inseriti nei riferimenti aziendali, footer, informative, schema e llms |
| Album | Canonical autonomo per ogni progetto, copertina per anteprima social, racconto visibile, breadcrumb e link contestuali |
| Intranet | Campi modificabili racconto, titolo SEO e descrizione SEO per album esistenti e nuovi; fallback specifici per i sei progetti già presenti |
| Database | `20261127120000_portfolio_editorial.sql` applicata a Supabase e cronologia locale/remota allineata. Aggiunti campi e testi iniziali, senza cambiare fotografie, slug, titoli o stato di pubblicazione |
| Sitemap | `/sitemap.xml` dinamica: quattro pagine marketing e sei album pubblicati al momento della verifica; immagini incluse, lastmod degli album dal database, nessun lastmod artificiale delle pagine statiche |
| Esclusioni | Policy noindex escluse dalla sitemap; bozze e URL ritirati esclusi. Eventi e Chi siamo non ripristinati |
| Robots | `/robots.txt` permette il sito e i crawler AI attraverso wildcard, esclude API, area riservata, transfer e percorsi demo/landing interni |
| LLM | `/llms.txt` dinamico con fatti aziendali, servizi, contatti, album pubblicati e link canonici; raggiungibile anche durante la manutenzione come robots/sitemap |
| Dati strutturati | Sostituito ProfessionalService con Organization + WebSite; aggiunti Service, ContactPage, CollectionPage e ImageGallery/ImageObject/BreadcrumbList pertinenti. Identificatori stabili e JSON protetto dalla chiusura di tag script |
| Prestazioni dati | Cache pubblica Supabase di cinque minuti, invalidazione immediata dopo modifica/pubblicazione/ritiro/eliminazione; streaming della griglia portfolio indipendente dalla hero |
| Video | Teaser compressi desktop/mobile, poster WebP e faststart; video decorativi senza audio, autoplay e loop conservati; sotto piega caricamento vicino alla viewport, pausa fuori vista, rispetto reduced-motion e risparmio dati |
| Immagini | Ottimizzazione Next e srcset attivi nei componenti pubblici, remotePatterns limitati agli host previsti, alt descrittivi della gallery |
| Animazioni | Contenuto SSR visibile senza JavaScript; ingresso progressivo con animazioni leggere, immagine manifesto solo dissolvenza |
| Mobile | Area menu 44px, voci coerenti con desktop, spazio riservato al WhatsApp nel footer Contatti; nessun overflow nelle viste provate |
| Sicurezza runtime | Integrata la patch Next 16.4.6 già preparata nel precedente lavoro; React/ReactDOM/react-server-dom-webpack aggiornati alla patch 19.2.9. `npm audit --omit=dev`: zero vulnerabilità rilevate al controllo. Non equivale a un penetration test né all'assenza di advisory negli strumenti di sviluppo |
| Header | nosniff, Referrer-Policy, SAMEORIGIN e CSP limitata a base-uri/object-src/frame-ancestors, compatibile con media e moduli |
| Qualità codice | Risolti i 16 errori e 4 warning preesistenti del lint mantenendo autenticazione con ricaricamento completo, validazione dei caratteri di controllo e interazioni dei dialog |

## Verifica

- Build di produzione completata con Next 16.4.6.
- TypeScript senza errori; lint completo senza errori o warning.
- 29 test unitari, 3 test HTML e 25 test HTTP in ambiente di sviluppo superati.
- Gli stessi 25 test HTTP superati anche su **build di produzione isolata**, con servizio Supabase fittizio e credenziali usa e getta; nessuna mutazione di prova sul database reale. Il test verifica anche cache, pubblicazione, modifica e ritiro degli album, canonical, sitemap e llms.
- Browser su build di produzione locale: 12 pagine, 10 URL sitemap, 6 description album distinte, JSON-LD valido, immagini responsive,404 reali, noindex policy, leggibilità senza JS e menu coerente.
- Verifiche di overflow su 320/390/1280 px e controlli Contatti anche 375/768 px; verificati primo e secondo passo del wizard, video mobile, reduced-motion e assenza di download dei video sotto piega prima dello scroll. Non una certificazione di accessibilità su ogni dispositivo.

Per ripetere il test della cache su build isolata:

```sh
INTRANET_TEST_MODE=production npm run test:intranet:integration
```

## Media e misure

| Risorsa | File precedente | Desktop ottimizzato | Mobile ottimizzato |
|---|---:|---:|---:|
| Showreel home |153,31MB | circa3,57MB /12s | circa1,05MB /12s |
| Hero portfolio |59,40MB | circa3,30MB /16s | circa1,07MB /16s |

Poster WebP: circa42KB home e65KB portfolio. Sono dimensioni dei file, non trasferimenti completi garantiti per ogni visita. Originali conservati; script riproducibile in `scripts/optimize-site-videos.py`.

Misure aggiuntive Chrome su build locale di produzione: viewport mobile 390×844/DPR3, CPU desktop rallentata 4×, latenza 150 ms, download 1,6 Mbps, cache HTTP browser disabilitata e tre campioni per pagina. Mediane iniziali LCP: home 824 ms, Matrimoni 1284 ms, portfolio 2480 ms; CLS 0 nella finestra osservata. Dopo il preload esplicito del poster, tre ulteriori campioni portfolio risultano circa2504–2520ms: prestazione al confine dei 2,5 s in questo scenario, non una certificazione CWV. Nessun confronto percentuale con il precedente audit: le condizioni sono diverse. Nessun INP reale o dato CrUX acquisito.

Dati e discovery file verificati in [seo-implementation-verification](seo-implementation-verification/public-pages.json), incluse misure prima/dopo il preload del poster. La priorità dei media è stata corretta e il volume drasticamente ridotto; le metriche di campo vanno comunque raccolte sulla release pubblica.

## Passaggi esterni ancora necessari

1. **Pubblicazione:** distribuire la release e disattivare la manutenzione quando si decide il rilancio. Fino a quel momento non si può dichiarare che i problemi siano corretti sul dominio pubblico. Verificare dopo il deploy pagine 200, sitemap, robots, llms e asset.
2. **Search Console / GA4 / RUM:** collegare gli account effettivamente posseduti e definire la misurazione; inviare la sitemap e verificare i canonical scelti da Google. Non sono stati inventati dati né aggiunti tracker senza una configurazione di account e privacy.
3. **Business Profile:** confermare proprietà, ricevimento clienti e area effettiva prima di modificare il profilo Google. L'indirizzo fornito è una sede aziendale; non è stata dichiarata apertura al pubblico o un orario non confermato.
4. **Processi aziendali:** conservazione effettiva, rapporti con i fornitori, qualifiche professionali e tempi contrattuali devono riflettere l'operatività reale; vedere [note dei testi](seo-implementation-notes.md). Non sono stati inventati prezzi, certificazioni, partnership o recensioni.
5. **Reputazione e GEO:** recensioni, crediti da partner, backlink e citazioni AI richiedono attività autentiche e misurazione continuativa; non sono problemi risolvibili aggiungendo un file. llms.txt non garantisce inclusione o citazioni.

L'intervento conserva titoli hero, stile grafico, font, menu e rimozioni precedentemente richiesti. Le nuove informazioni operative e i racconti album sono visibili e gestibili, senza ricreare sezioni rimosse dalla homepage.

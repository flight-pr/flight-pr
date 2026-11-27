# Audit visuale e mobile — Flight P.R.

27 novembre 2026. Ambiente misurato: `http://localhost:3000`, Chrome headless locale con Playwright, JavaScript attivo salvo prova specifica. Produzione in manutenzione 503: questi risultati non descrivono un deploy pubblico né sostituiscono Core Web Vitals reali. Nessun contenuto modificato e nessun modulo inviato.

## Esito

La gerarchia della homepage è chiara: immagine pertinente, titolo leggibile, descrizione dell'offerta e CTA primaria già nella prima schermata sia a 1920×1080 sia a 375×812. Nessuno scroll orizzontale osservato nei quattro percorsi provati su mobile. Le hero non richiedono modifiche di font o ripristino di sezioni rimosse.

| Vista | H1 / contenuto iniziale | CTA / accesso successivo | Overflow orizzontale |
|---|---|---|---|
| Home desktop 1920×1080 | H1 visibile, y374–607 | CTA evento visibile; contatti nella navigazione | No |
| Home mobile 375×812 | H1 visibile, y351–457 | CTA evento y594 circa, link Matrimoni e WhatsApp visibili | No |
| Matrimoni mobile 375×812 | H1 visibile, y291–372 | «Raccontateci la vostra data» visibile | No |
| Portfolio mobile 375×812 | H1 visibile, y190–281 | Prima card album già nella prima schermata; menu e WhatsApp disponibili | No |
| Contatti mobile 375×812 | H1 semantico sr-only, intestazione visiva «Di che si tratta?» | Scelte visibili e Continua nel footer fisso | No |

Il fatto che l'H1 dei Contatti sia nascosto con tecnica screen-reader-only non equivale a un'assenza del titolo o a una violazione SEO: la funzione del wizard è chiaramente espressa dal titolo visibile. Nessuna valutazione di contrasto numerica WCAG è stata eseguita.

## Problemi verificati

### Media — contenuti animati invisibili senza JavaScript

Nella home con JavaScript disabilitato, il titolo principale e «Ogni storia merita il proprio film» sono presenti nel DOM ma hanno antenato con `opacity:0`. Rilevati 19 elementi con stile inline `opacity:0`. È una degradazione della leggibilità in caso di JavaScript bloccato o mancata hydration. Non implica che Google non possa indicizzare il testo: esso è presente nell'HTML iniziale e Google può renderizzare JavaScript. Raccomandazione: contenuto visibile come fallback e animazione come miglioramento progressivo; verificare anche errore di caricamento script e preferenza movimento ridotto.

### Media — area tappabile del menu mobile piccola

«Apri menu» misura **24×24 px** nelle tre viste marketing mobile. Portare l'area di interazione a circa 44–48 px senza ingrandire necessariamente l'icona. Anche il logo Home misura 56×44 e «Scopri i matrimoni» circa123×34. La soglia di 48 px è qui un obiettivo ergonomico, non una dichiarazione automatica di non conformità WCAG: il criterio AA WCAG2.2 ammette in generale 24px ed eccezioni/spaziature.

Il menu aperto mostra esattamente **Home, Matrimoni, Portfolio, Parliamone**, coerenti con desktop (Contatti come CTA desktop). Nessun overflow e testi leggibili. La voce WhatsApp in fondo è un contatto aggiuntivo coerente con il sito.

### Bassa — contatti fissi sopra contenuto

A375×812 il pulsante WhatsApp è sopra l'angolo inferiore destro della card «Altro», pur lasciando etichetta e pulsante Continua leggibili. Verificare sull'intero wizard e su viewport più bassi che non copra campi, errori o opzioni interattive; valutare spazio riservato o posizione adattiva. In portfolio copre una piccola porzione della prima card: è l'effetto atteso di un contatto flottante, non un blocco della navigazione.

La chiusura del wizard misura42×42 e Indietro circa98×46: miglioramento ergonomico minore rispetto al menu. Le card di selezione e Continua hanno superfici ampie.

## Screenshot acquisiti

- `screenshots/home-desktop.png`
- `screenshots/home-mobile.png`
- `screenshots/matrimoni-mobile.png`
- `screenshots/portfolio-mobile.png`
- `screenshots/contatti-mobile.png`
- `screenshots/mobile-menu.png`

Le catture attendono caricamento pagina e1,8secondi di animazione iniziale (menu0,5secondi). La toolbar Agentation e badge «1 Insight» sono strumenti di **sviluppo**, presenti nelle immagini: non attribuirli alla produzione. Le hero video possono mostrare fotogrammi diversi fra prove; non è un difetto di layout. Sono screenshot above-the-fold, non una verifica visuale di ogni punto di tutte le pagine.

## Evidenze e limiti

`evidence/visual.json` contiene box H1, controlli visibili, dimensioni dei target, overflow e risultato senza JavaScript. Verifica visuale eseguita anche aprendo tutte le sei immagini. Non sono stati testati login, invio richieste o conversazioni WhatsApp; non è stata fatta una certificazione di accessibilità, né una misura di CLS da screenshot. Prestazioni e immagini sono nel sottoaudit dedicato.

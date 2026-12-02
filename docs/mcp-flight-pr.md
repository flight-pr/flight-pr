# Flight P.R. — MCP per ChatGPT Work

Il progetto include un server MCP remoto Streamable HTTP, integrato in Next.js, per due flussi separati: **Proposte web e DEMO su `https://app.flightpr.it/<slug>`** e nuove pagine del sito principale su `https://flightpr.it/<slug>`. Entrambi usano lo stesso endpoint MCP `https://flightpr.it/api/mcp`; il dominio dell’endpoint non determina il dominio delle pagine generate. L’autenticazione usa gli account staff Supabase già esistenti, con consenso OAuth, PKCE S256 e registrazione dinamica dei client (DCR). Non servono chiavi OpenAI né un processo MCP separato.

Il codice e la migrazione sono pronti nel repository. Questo intervento **non applica la migrazione al database remoto, non modifica le variabili Vercel e non pubblica un deployment**. La connessione in ChatGPT richiede prima l’attivazione descritta sotto.

## Proposte web su app.flightpr.it

Per una Proposta web usare **`flight_describe_landings`, `flight_create_landing`, `flight_get_landing` e gli altri strumenti `*_landing`**. Scrivono nella tabella `landing_pages`, la stessa dell’editor **Landing pages** dell’area staff. Non creano record nel CMS del sito principale.

Il template è sempre **Attività**, che include il banner DEMO Flight P.R. e `noindex, nofollow`. Lo strumento non accetta un template diverso né uno stato di pubblicazione nella creazione o nell’aggiornamento: la nuova proposta nasce in bozza, il suo URL pubblico risponde `404` e l’anteprima è visibile solo allo staff. La pubblicazione è separata e produce un URL `https://app.flightpr.it/<slug>`, escluso dalla sitemap. I percorsi principali `/veronica`, `/elimua`, `/manzone` e gli altri percorsi riservati non possono essere sovrascritti.

Le Proposte web riusano lo schema e il rendering delle landing esistenti: titolo, hero, presentazione, fotografie, servizi, gallery, approfondimento, FAQ, contatti e inviti all’azione. Gli strumenti di descrizione restituiscono lo schema completo e alcuni URL di immagini utilizzabili. L’estensione landing non richiede una nuova migrazione SQL; richiede che siano già presenti le migrazioni intranet/landing e, per l’autenticazione MCP, la migrazione OAuth indicata sotto.

I permessi sono **`landings:read`, `landings:write`, `landings:publish`**. Un collegamento con soli scope `pages:*` non acquisisce automaticamente questi permessi: dopo il deploy aggiornare gli strumenti della connessione e autorizzare i nuovi scope OAuth. È possibile collegare solo gli scope `landings:*`, senza accesso al CMS principale. La prima richiesta anonima propone `landings:read`; scrittura e pubblicazione richiedono i rispettivi permessi aggiuntivi.

L’archivio landing conserva una sola copia dei contenuti. Per evitare modifiche immediate e non richieste a una proposta online, `flight_update_landing` accetta solo bozze: per modificare una proposta pubblicata occorre chiedere prima il ritiro esplicito, poi aggiornare e ripubblicare. Ogni modifica o pubblicazione richiede `expected_updated_at`, ottenuto dall’ultima lettura, e controlla anche le modifiche concorrenti fatte nell’editor staff.

## Cosa può fare

| Strumento | Permesso | Risultato |
|---|---|---|
| `flight_describe_landings` | `landings:read` | Schema e immagini per Proposte web su app.flightpr.it |
| `flight_list_landings` | `landings:read` | Landing Attività esistenti, bozze e pubblicate |
| `flight_get_landing` | `landings:read` | Contenuti, stato, timestamp e anteprima staff |
| `flight_create_landing` | `landings:write` | Nuova Proposta web privata nello stesso archivio dell’intranet |
| `flight_update_landing` | `landings:write` | Aggiornamento parziale di una bozza |
| `flight_publish_landing` | `landings:publish` | Pubblicazione su app.flightpr.it, noindex ed esclusa dalla sitemap |
| `flight_unpublish_landing` | `landings:publish` | Ritiro della proposta, conservandola in bozza |
| `flight_describe_pages` | `pages:read` | Schema dei contenuti, immagini disponibili e percorsi riservati |
| `flight_list_pages` | `pages:read` | Pagine CMS, stato e versione, con paginazione |
| `flight_get_page` | `pages:read` | Bozza, copia pubblicata e URL di anteprima |
| `flight_create_page` | `pages:write` | Nuova pagina privata in bozza |
| `flight_update_page` | `pages:write` | Aggiornamento parziale della bozza |
| `flight_publish_page` | `pages:publish` | Pubblicazione della bozza e aggiunta alla sitemap |
| `flight_unpublish_page` | `pages:publish` | Ritiro dal sito, conservando la bozza |

Ogni famiglia richiede il proprio scope di lettura: `landings:read` per le Proposte web, `pages:read` per il sito principale. È possibile autorizzare solo lettura, lettura e modifica, oppure anche pubblicazione, per una famiglia o per entrambe. Gli strumenti dichiarano separatamente letture e scritture, compresi gli effetti della pubblicazione, per permettere al client di applicare i propri controlli.

Le pagine del CMS principale usano il layout Flight P.R., con navigazione e footer del sito, titolo e descrizione SEO, URL canonico, metadati social e dati strutturati WebPage. Le sezioni disponibili sono testo, immagine, gallery, servizi, FAQ e invito al contatto. Testi semplici e immagini già caricate nella libreria `/media`: nessuna esecuzione di codice fornito dal modello.

La pubblicazione salva una copia separata dalla bozza. Modificare una pagina online non ne cambia il contenuto pubblico finché non viene pubblicata di nuovo. Ogni modifica richiede `expected_version`: una versione superata restituisce un conflitto, senza sovrascrivere il lavoro successivo. Lo slug resta immutabile. Un nome già usato restituisce un conflitto, senza creare duplicati.

Gli strumenti `*_page` gestiscono nuove pagine CMS; le pagine principali già definite nel codice (`/`, `/matrimoni`, `/portfolio`, `/contatti`, ecc.) restano gestite nel codice. Gli strumenti `*_landing` gestiscono invece le Proposte web nel sistema landing esistente. Solo le pagine CMS principali entrano nella sitemap; il menu principale non viene modificato automaticamente.

## Attivazione in produzione

1. Applicare al database Supabase collegato la migrazione `supabase/migrations/20261202120000_site_pages_mcp.sql`, dopo le migrazioni intranet già presenti. Crea l’archivio pagine, la vista pubblica senza bozze e le tabelle/funzioni OAuth. Usare il normale flusso di migrazione del progetto, controllando quali migrazioni verranno applicate.
2. Impostare le variabili **server** nel deployment Vercel che serve sia `flightpr.it` sia `dash.flightpr.it`:

   ```dotenv
   MCP_ENABLED=true
   MCP_PUBLIC_URL=https://flightpr.it/api/mcp
   MCP_AUTH_ORIGIN=https://dash.flightpr.it
   MCP_OAUTH_SECRET=<segreto casuale generato con openssl rand -hex 32>
   MCP_REDIRECT_URIS=https://chatgpt.com/connector_platform_oauth_redirect
   ```

   Sono inoltre necessarie le variabili Supabase già usate dall’intranet: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Non inserire mai la service role key o `MCP_OAUTH_SECRET` nella configurazione ChatGPT, in un prompt o in una variabile `NEXT_PUBLIC_`.
3. Eseguire build e deploy. L’endpoint MCP sarà `https://flightpr.it/api/mcp`. OAuth verrà gestito da `https://dash.flightpr.it/api/mcp/oauth/…`.
4. Verificare che gli endpoint di discovery restituiscano JSON e che l’endpoint MCP senza token restituisca `401` con `WWW-Authenticate`:

   ```bash
   curl -i https://flightpr.it/.well-known/oauth-protected-resource/api/mcp
   curl -i https://dash.flightpr.it/.well-known/oauth-authorization-server
   curl -i https://flightpr.it/api/mcp
   ```

   La metadata OAuth usa l’issuer esatto `https://dash.flightpr.it`, pubblica PKCE S256 e include `iss` nei redirect. Non configurare redirect o riscritture aggiuntive verso il dominio pubblico per questi endpoint.
5. Se il firewall Vercel protegge il deployment, consentire le richieste HTTPS agli endpoint MCP, discovery e OAuth. Il controllo degli account e dei permessi resta applicato dal server.

Per disattivare nuovi accessi e richieste MCP impostare `MCP_ENABLED=false` e ridistribuire. Le pagine già pubblicate continuano a essere servite: l’archivio pubblico è indipendente dal collegamento MCP.

## Collegamento a ChatGPT Work

Seguire la procedura OpenAI [Connect and test your plugin](https://developers.openai.com/plugins/deploy/connect-chatgpt):

1. Aprire [Plugin di ChatGPT](https://chatgpt.com/plugins), selezionare **+ → Add custom MCP server**.
2. Nome: **Flight P.R. — Proposte web**. Descrizione: **Crea, aggiorna e pubblica Proposte web su app.flightpr.it e pagine del sito principale con permessi separati.**.
3. Collegamento HTTP remoto: `https://flightpr.it/api/mcp`.
4. Selezionare OAuth con registrazione dinamica del client; il server espone discovery e DCR. Non è previsto un client secret statico.
5. Copiare l’esatto redirect URI mostrato nelle impostazioni della connessione e verificarlo in `MCP_REDIRECT_URIS`. Il valore predefinito è il callback stabile ChatGPT; se la connessione mostra un callback diverso, aggiungerlo all’elenco, separato da virgole, e ridistribuire. Non usare wildcard. Per client desktop sono accettati callback HTTP loopback esplicitamente autorizzati, con porta e percorso esatti.
6. Completare **Create as a plugin**, avviare il collegamento e accedere con un account staff Flight P.R. attivo. La pagina Flight P.R. mostra applicazione, account, callback e permessi richiesti: approvare il collegamento per concederli.
7. Aprire una nuova conversazione Work e selezionare il collegamento Flight P.R. Verificare che siano disponibili i quattordici strumenti, compresi `flight_create_landing` e `flight_get_landing`. Per le Proposte web autorizzare `landings:read landings:write`, aggiungendo `landings:publish` solo se si desidera anche pubblicare e ritirare. La disponibilità della creazione di connessioni personalizzate dipende dalle impostazioni dell’account/workspace.

OpenAI documenta OAuth, DCR, callback e scope in [Authentication](https://developers.openai.com/plugins/build/auth). Dopo modifiche agli strumenti o ai metadati, aggiornare la connessione con **Refresh** e riprovare in una nuova conversazione. Il collegamento nell’account ChatGPT non viene creato automaticamente dal codice di questo repository.

## Flusso di utilizzo

Esempi di richieste da inviare con il collegamento attivo:

> Crea una Proposta web in bozza per questa attività usando flight_describe_landings e flight_create_landing. Deve risiedere su app.flightpr.it, con banner DEMO, noindex e nessuna voce nella sitemap. Rileggila con flight_get_landing e mostrami il link di anteprima staff. Non pubblicarla.

> Pubblica la Proposta web che abbiamo appena verificato, usando flight_publish_landing con il suo ultimo updated_at.

> Ritira la Proposta web con flight_unpublish_landing, modifica la bozza e mostrala di nuovo prima di ripubblicarla.

Per le pagine del sito principale, usare invece:

> Crea una pagina in bozza per la fotografia degli eventi aziendali a Roma, con titolo, introduzione, servizi, FAQ e un pulsante verso /contatti. Usa lo stile Flight P.R. e mostrami il link di anteprima.

> Leggi la bozza della pagina, aggiungi una sezione sulle riprese con drone senza inventare certificazioni o prezzi e conserva gli altri contenuti.

> Pubblica la versione che abbiamo appena verificato.

> Ritira questa pagina dal sito, conservando la bozza.

L’anteprima è disponibile allo staff in **Pagine del sito** (`https://dash.flightpr.it/pages`), con link alla bozza e, quando esiste, alla versione pubblica. Il pubblico riceve `404` per una pagina non ancora pubblicata o ritirata. Nessun contenuto di bozza viene incluso nella sitemap o nella risposta della vista SQL pubblica.

Le Proposte web sono visibili nell’editor **Landing pages** (`https://dash.flightpr.it/landings`). Il risultato MCP contiene inoltre un’anteprima staff diretta su `https://dash.flightpr.it/landings/<id>`. Il loro link pubblico rimane esclusivamente `https://app.flightpr.it/<slug>` e non viene aggiunto alla sitemap.

Per revocare tutte le sessioni di un’applicazione per il proprio account: **Collegamenti ChatGPT → Revoca collegamento** (`https://dash.flightpr.it/mcp`). La sospensione o cancellazione di un account staff impedisce l’uso delle sue credenziali MCP.

## Autenticazione e manutenzione

- Codici OAuth: 5 minuti, monouso, vincolati a client, callback, risorsa e PKCE.
- Consenso: cookie HttpOnly firmato, SameSite Lax, Secure in HTTPS, valido 10 minuti; POST vincolato a nonce, account e origine.
- Access token: un’ora; refresh token: scadenza assoluta di 30 giorni. Solo gli hash vengono memorizzati. Rotazione e consumo dei codici avvengono in una transazione PostgreSQL; il riuso di un refresh token revoca la sua famiglia.
- Ogni richiesta verifica risorsa, scadenza, revoca e account staff attivo; ogni strumento verifica il proprio scope. La service role key resta sul server.
- Il protocollo è gestito dall’SDK MCP ufficiale; trasporto senza sessioni in memoria, risposta JSON e limite di 1 MiB per richiesta, adatti ai deployment serverless. L’MCP non espone CRM, preventivi, trasferimenti o gestione del personale.
- Le tabelle OAuth sono accessibili solo al server. La tabella pagine applica RLS e permessi per colonna; la vista pubblica espone solo la copia pubblicata, senza bozze.
- I limiti persistono in PostgreSQL: registrazione DCR 30 richieste/ora per origine di rete e 300/ora complessive; token 240 richieste/minuto per origine e 3000/minuto complessive. Su Vercel viene usato esclusivamente l’header di indirizzo della piattaforma; altrove le richieste condividono un bucket locale. Sono memorizzati solo hash HMAC dell’indirizzo. I limiti del firewall del deployment possono aggiungere protezioni secondo il carico previsto.
- Programmare giornalmente `select public.cleanup_mcp_oauth();` con il job scheduler del database: elimina codici scaduti e famiglie di token oltre la scadenza assoluta. I record scaduti sono comunque rifiutati anche senza il job. I client registrati vengono conservati per consentire i collegamenti successivi.

## Verifica ripetibile

```bash
npm run test:mcp
npm run test:mcp:db
npm run test:intranet
npm run test:intranet:integration
npm run build
```

I test HTTP avviano un server Next e un servizio Supabase **fittizio su loopback**, con credenziali di test. Verificano OAuth, PKCE, consenso, scope, rotazione, riuso, revoca e sospensione; usano il client SDK MCP reale per leggere gli strumenti e creare/modificare/pubblicare/ritirare pagine e Proposte web. Per le landing verificano anche un token con soli scope `landings:*`, condivisione dell’archivio con l’editor staff, conflitti, URL sul dominio app, noindex, esclusione dalla sitemap e anteprima privata. Non inviano richieste al database di produzione.

`test:mcp:db` usa PGlite (motore PostgreSQL in memoria) per applicare la migrazione reale e verificare RLS, privilegi per colonna, isolamento delle bozze, trigger di versione, transazioni dei token, revoca e limiti delle funzioni SQL. Il test inizializza una tabella staff minima per isolare la migrazione: il deploy deve comunque usare le migrazioni intranet complete del progetto.

Prima dell’uso effettivo completare il collegamento OAuth in ChatGPT e provare creazione, anteprima, pubblicazione e ritiro con una pagina di prova. Il test tramite client SDK locale non equivale a una connessione già verificata nell’account ChatGPT.

## Errore OAuth con ui_locales

ChatGPT aggiunge `ui_locales=it-IT` alla richiesta di autorizzazione. Il parser ignora questi parametri aggiuntivi all’ingresso, mantenendo obbligatori PKCE S256, risorsa, client e callback validi; il consenso firmato mantiene uno schema rigoroso.

Se compare ancora `Richiesta OAuth non valida: sono richiesti PKCE S256 e resource.` con tutti i parametri presenti, controllare che il deployment attivo includa la correzione in `lib/mcp/oauth.ts` (`authorizationSchema.strip().safeParse(...)`). Salvare la modifica in Git, fare push e distribuire quel nuovo commit su Vercel. Il redeploy di un commit precedente continua a usare il parser precedente. Dopo il deploy avviare un nuovo collegamento OAuth da ChatGPT. Non servono migrazioni o cambi di variabili d’ambiente per questa correzione.

## Errore di origine dopo il consenso

Se dopo il pulsante di collegamento compare `access_denied` / `Origine non consentita.`, verificare la policy della pagina di consenso. Deve usare `Referrer-Policy: strict-origin`: `no-referrer` può far inviare `Origin: null` nei POST dei normali moduli HTML, che il server rifiuta correttamente. La policy è impostata sia nel documento HTML sia nella regola specifica di `next.config.ts`, dopo gli header globali, per evitare sovrascritture. Mantiene l’origine ed esclude percorso e query OAuth dal Referer. Il controllo POST continua ad accettare soltanto l’origine del server OAuth e mantiene la verifica di cookie firmato, nonce, scadenza e account staff.

Dopo aver distribuito la correzione, avviare una nuova richiesta di collegamento da ChatGPT: la vecchia pagina di consenso già aperta conserva la policy precedente. Non servono modifiche al database né alle variabili d’ambiente.

## Il primo clic non torna a ChatGPT e il secondo risulta scaduto

Se la console di Chrome mostra una violazione di `form-action 'self'`, la CSP sta bloccando il redirect OAuth dopo il POST. Il server ha già preparato il codice e cancellato il cookie di consenso; un secondo invio dalla vecchia pagina viene quindi rifiutato come scaduto.

La pagina di consenso consente ora `form-action 'self'` più l’origine del callback validato per quel client. La policy viene inviata nell’header e nel documento HTML, così resta efficace anche con gli header globali di Next/Vercel. Il callback completo deve comunque corrispondere esattamente a quello registrato e configurato: non sono ammessi domini arbitrari. Restano attive tutte le verifiche di origine, nonce, account, PKCE e scadenza.

Dopo il deploy chiudere la vecchia pagina di consenso e riavviare il collegamento da ChatGPT, usando una nuova richiesta OAuth.

# Note di implementazione dei contenuti SEO

27 novembre 2026. Testi applicati alle pagine pubbliche senza cambiare gli H1 approvati o ripristinare le sezioni rimosse.

## Testi e metadati

- Home: metadati specifici; nel manifesto è inserito il testo richiesto sull'agenzia di produzione visiva, dall'ideazione alla post-produzione. Le categorie di servizio sono esplicite nei contenuti visibili.
- Matrimoni: title e descrizioni specifici, contenuti operativi in introduzione e processo, cinque domande e risposte visibili. Nessuna durata, prezzo, luogo o garanzia di volo inventati.
- Contatti: metadati dedicati alla richiesta di disponibilità e preventivo; wizard e H1 esistenti mantenuti.
- Privacy e cookie: eliminati i placeholder, descritti modulo, accessi riservati, conservazione per finalità, fornitori tecnici, diritti e tecnologie effettivamente rilevate. Noindex e canonical autonomo mantenuti.
- Rimossi i riferimenti promozionali non documentati a certificazioni ENAC/EASA e standard RAI nelle pagine attive; le riprese aeree sono descritte in termini di progetto e fattibilità.
- I counter restano riferiti al 2025, con un nome accessibile che esplicita il periodo; non sono stati inventati nuovi conteggi.

## Dati aziendali da completare o confermare

Il titolare ha fornito durante l’implementazione i dati aziendali: **Flight P.R. di Simone Angelini**, sede **Viale Bruno Pelizzi 163, 00173 Roma**, P.IVA **18244501005**. Sono stati inseriti nelle informative. La sede a Roma è riportata anche nei metadati e nel blocco servizi, senza dichiarare ricevimento clienti, orari o accesso senza appuntamento. La ragione sociale e la sede non sono state ricavate dalle fotografie o da una directory esterna.

La conservazione delle richieste è descritta mediante criteri legati alla gestione del progetto e agli obblighi applicabili, non con un termine numerico fittizio. La durata effettiva, le eventuali cancellazioni periodiche, i ruoli contrattuali dei fornitori, le regioni dei dati e le garanzie per trasferimenti internazionali devono corrispondere alla gestione reale: nessun automatismo di cancellazione è stato aggiunto in questo incarico di copy.

Non risultano nel codice attuale analytics, pixel pubblicitari o feed social incorporati. La cookie policy si riferisce alla configurazione applicativa; verificare anche eventuali tecnologie introdotte dalla configurazione del deploy/CDN. Se vengono aggiunti analytics o servizi di tracciamento, aggiornare informativa e controlli prima dell'attivazione. I cookie auth Supabase sono descritti come tecnici per il personale, con durata dipendente dal ciclo di sessione; non è stata inventata una tabella di cookie remoti non osservati.

Ricevimento in sede, persone/ruoli da pubblicare, copertura geografica dettagliata, qualifiche, termini di consegna e prezzi non possono essere dedotti dalle fotografie. Il copy invita a definirli nella proposta individuale. L'eventuale Business Profile e la titolarità dei profili esterni rimangono verifiche dell'account del titolare.

## Fonti per la verifica dei testi informativi

- [Regolamento (UE) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj/ita), in particolare basi del trattamento, informativa e diritti.
- Implementazione del modulo `components/contact-form.tsx`, API `app/api/contact-requests/route.ts`, migrazione `20261127090000_contact_requests.sql`, server di autenticazione e storage del progetto.

Queste note distinguono i testi concretamente aggiornati dai fatti che richiedono informazioni aziendali ulteriori; non presentano la sola riscrittura come una verifica legale completa.

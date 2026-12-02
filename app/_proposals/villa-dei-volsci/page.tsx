/* eslint-disable @next/next/no-img-element -- Responsive WebP variants are supplied by the proposal package. */
"use client";
import "./villa.css";

const media = "/media/proposals/villa-dei-volsci";


const spaces = [
  { id: "giardino", name: "Il giardino", moment: "L’aperitivo", text: "L’ombra degli alberi secolari e la corte porticata accolgono i primi brindisi.", alt: "Scena illustrativa di un giardino con tavolini all’ombra dei pini" },
  { id: "piscina", name: "Il bordo piscina", moment: "Il dopocena", text: "Il bordo piscina fa da cornice al taglio della torta e agli ultimi brindisi della serata.", alt: "Scena illustrativa di tavole allestite accanto a una piscina al crepuscolo" },
  { id: "sale", name: "Le sale interne", moment: "Il ricevimento", text: "Due sale collegate ospitano il ricevimento anche quando il tempo cambia.", alt: "Scena illustrativa di una sala con tavole apparecchiate e finestre ad arco" },
];

export default function VillaDeiVolsciPage() {
  return (
    <main id="main" className="vv-page">
      <header className="vv-nav">
        <a className="vv-mark" href="#inizio">Villa dei Volsci</a>
        <nav aria-label="Navigazione della proposta">
          <a href="#spazi">Gli spazi</a>
          <a href="#ricevimenti">Ricevimenti</a>
          <a className="vv-nav-visit" href="#visita">La visita <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <section id="inizio" className="vv-hero" aria-labelledby="villa-heading">
        <picture>
          <source media="(max-width: 650px)" srcSet={`${media}/villa-mobile.webp 490w`} sizes="100vw" />
          {/* Local WebP variants are precomputed so the media needs no image optimizer. */}
          <img src={`${media}/villa.webp`} alt="" width={768} height={512} fetchPriority="high" />
        </picture>
        <div className="vv-hero-copy">
          <p className="vv-kicker">Velletri · Castelli Romani</p>
          <h1 id="villa-heading">Villa dei<br /><em>Volsci</em></h1>
          <p className="vv-hero-description">Matrimoni e ricevimenti tra giardino, corte e sale storiche.</p>
          <a className="vv-button vv-button-light" href="#spazi">Esplora la villa <span aria-hidden="true">↓</span></a>
        </div>
        <p className="vv-hero-note">Proposta Flight P.R. · Immagine illustrativa</p>
      </section>

      <section id="spazi" className="vv-spaces vv-inner" aria-labelledby="spazi-heading">
        <div className="vv-section-head">
          <div>
            <p className="vv-kicker">Gli spazi</p>
            <h2 id="spazi-heading">Il ricevimento, <em>spazio per spazio.</em></h2>
          </div>
          <p>Un aperitivo all’ombra, il pranzo o la cena in sala, l’ultimo brindisi a bordo piscina. Scegli un ambiente per scoprire come può accogliere i tuoi ospiti.</p>
        </div>
        <nav className="vv-space-nav" aria-label="Scegli un ambiente">
          {spaces.map((space) => <a href={`#${space.id}`} key={space.id}>{space.name} <span aria-hidden="true">↗</span></a>)}
        </nav>
        <div className="vv-gallery">
          {spaces.map((space) => (
            <article id={space.id} key={space.id} className="vv-card" tabIndex={-1}>
                  <img src={`${media}/${space.id}.webp`} srcSet={`${media}/${space.id}-small.webp 440w, ${media}/${space.id}.webp 768w`} sizes="(max-width: 650px) 85vw, 33vw" alt={space.alt} width={768} height={512} loading="lazy" decoding="async" />
              <div className="vv-card-copy">
                <p className="vv-kicker">{space.moment}</p>
                <h3>{space.name}</h3>
                <p>{space.text}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="vv-caption">Immagini illustrative della proposta.</p>
      </section>

      <section id="ricevimenti" className="vv-reception" aria-labelledby="ricevimenti-heading">
        <div className="vv-inner vv-reception-inner">
          <div>
            <p className="vv-kicker">Matrimoni, cerimonie ed eventi</p>
            <h2 id="ricevimenti-heading">A tavola con <em>Benito al Bosco.</em></h2>
            <p>La cucina del gruppo Benito al Bosco accompagna i ricevimenti della villa. Il servizio di banqueting segue le diverse fasi della giornata, dall’aperitivo alla festa.</p>
          </div>
          <dl>
            <div><dt>Allestimenti</dt><dd>Mise en place e composizioni floreali da scegliere con il team della villa.</dd></div>
            <div><dt>Organizzazione</dt><dd>Supporto wedding planner per comporre gli spazi e i tempi del matrimonio.</dd></div>
            <div><dt>In caso di pioggia</dt><dd>Due sale interne collegate permettono di organizzare il ricevimento al coperto.</dd></div>
          </dl>
        </div>
      </section>

      <section id="visita" className="vv-visit vv-inner" aria-labelledby="visita-heading">
        <div>
          <p className="vv-kicker">Località Papazzano · Velletri</p>
          <h2 id="visita-heading">Il prossimo passo <em>è una visita.</em></h2>
          <p>Via di Cori, 20 · 00049 Velletri (RM)</p>
        </div>
        <details>
          <summary className="vv-button vv-button-dark">Anteprima della richiesta <span aria-hidden="true">↓</span></summary>
          <p>Per organizzare una visita, indica il periodo che hai in mente, il tipo di evento e il numero indicativo di ospiti.</p>
          <small>Funzione dimostrativa. Nessuna richiesta viene inviata.</small>
        </details>
      </section>

      <footer className="vv-footer">
        <p>Villa dei Volsci · Proposta web Flight P.R.</p>
        <a href="#inizio">Torna all’inizio <span aria-hidden="true">↑</span></a>
      </footer>
    </main>
  );
}

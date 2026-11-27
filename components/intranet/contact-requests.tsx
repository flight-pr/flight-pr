"use client";
import { ArrowUpRight, Check, Inbox, Mail, Phone, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { requestStatuses, type ContactRequest } from "@/lib/contact/schema";
import { api, date, Modal } from "./ui";

type Response = { requests: ContactRequest[]; total: number };
export function ContactRequests() {
  const [data, setData] = useState<Response>({ requests: [], total: 0 });
  const [page, setPage] = useState(0); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [selected, setSelected] = useState<ContactRequest | null>(null); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    void api<Response>(`requests?page=${page}`).then((next) => { if (active) { setData(next); setError(""); } }).catch((error) => { if (active) setError((error as Error).message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);
  async function refresh() {
    setLoading(true); setError("");
    try { setData(await api<Response>(`requests?page=${page}`)); }
    catch (error) { setError((error as Error).message); } finally { setLoading(false); }
  }
  async function changeStatus(status: ContactRequest["status"]) {
    if (!selected) return; setBusy(true); setError(""); setMessage("");
    try {
      const updated = await api<ContactRequest>(`requests?id=${selected.id}`, "PATCH", { status });
      setSelected(updated); setData((current) => ({ ...current, requests: current.requests.map((item) => item.id === updated.id ? updated : item) })); setMessage("Stato della richiesta aggiornato.");
    } catch (error) { setError((error as Error).message); } finally { setBusy(false); }
  }
  function navigate(next: number) { setLoading(true); setPage(next); }
  return <>
    <div className="staff-page-heading"><div><h1>Richieste dal sito</h1><p>Le risposte inviate dal modulo Contatti, dalla più recente.</p></div><button className="staff-button staff-button-light" onClick={refresh} disabled={loading || busy}><RefreshCw size={17}/>Aggiorna</button></div>
    {error && !selected && <p className="staff-error" role="alert">{error}</p>}
    <div className="staff-section-stats"><span><strong>{data.total}</strong> richieste ricevute</span><span><strong>{data.requests.filter((item) => item.status === "Nuova").length}</strong> nuove in questa pagina</span></div>
    <section className="staff-card">
      {loading ? <p className="staff-empty" role="status">Caricamento richieste…</p> : !data.requests.length ? <div className="staff-empty"><Inbox size={28}/><h2>{error ? "Richieste non disponibili" : "Le prossime storie iniziano qui."}</h2><p>{error ? "Riprova ad aggiornare l’elenco." : "Le richieste inviate dal sito compariranno in questa sezione."}</p></div> : <div className="staff-table-wrap"><table className="staff-table"><thead><tr><th>RICEVUTA IL</th><th>NOME</th><th>ARGOMENTO</th><th>RICONTATTO</th><th>STATO</th><th><span className="staff-sr-only">Dettagli</span></th></tr></thead><tbody>{data.requests.map((item) => <tr key={item.id}>
        <td>{date(item.created_at, true)}</td><td><strong>{item.name} {item.surname}</strong>{item.company && <p>{item.company}</p>}</td><td>{item.event_type}</td><td>{item.preferred_channel}<p>{item.phone}</p></td><td><span className="staff-tag">{item.status}</span></td><td><button className="staff-text-button" onClick={() => { setSelected(item); setError(""); setMessage(""); }}>Apri richiesta <ArrowUpRight size={16}/></button></td>
      </tr>)}</tbody></table></div>}
      <div className="staff-table-footer"><span>Pagina {page + 1} · {data.total} richieste</span><div className="staff-inline-actions"><button className="staff-text-button" disabled={loading || page === 0} onClick={() => navigate(page - 1)}>Precedenti</button><button className="staff-text-button" disabled={loading || (page + 1) * 50 >= data.total} onClick={() => navigate(page + 1)}>Successive</button></div></div>
    </section>
    {selected && <Modal title={`${selected.name} ${selected.surname}`} subtitle={`${selected.event_type} · Ricevuta il ${date(selected.created_at, true)}`} onClose={() => { if (!busy) { setSelected(null); setError(""); } }} wide>
      <div className="staff-editor-form">
        {error && <p className="staff-error" role="alert">{error}</p>}
        {message && <p className="staff-notice" role="status"><Check size={16}/>{message}</p>}
        <div className="staff-form-grid"><label>Stato della richiesta<select aria-label="Stato della richiesta" value={selected.status} disabled={busy} onChange={(event) => changeStatus(event.target.value as ContactRequest["status"])}>{requestStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><div><h3>Preferenze di ricontatto</h3><p>{selected.preferred_channel} · {selected.preferred_slot}</p></div></div>
        <div className="staff-inline-actions staff-request-contact"><a className="staff-button staff-button-light" href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}><Phone size={16}/>{selected.phone}</a>{selected.email && <a className="staff-button staff-button-light" href={`mailto:${selected.email}`}><Mail size={16}/>{selected.email}</a>}</div>
        <dl className="staff-request-details">
          {selected.company && <div><dt>Azienda</dt><dd>{selected.company}</dd></div>}
          {selected.event_type !== "Servizi Enterprise" && <><div><dt>Data prevista</dt><dd>{selected.event_date ? date(selected.event_date) : "Da definire"}</dd></div><div><dt>Luogo</dt><dd>{selected.place || "Non indicato"}</dd></div><div><dt>Servizi</dt><dd>{selected.services.join(" · ") || "Da concordare"}</dd></div></>}
          <div><dt>{selected.event_type === "Servizi Enterprise" ? "Messaggio" : "Note"}</dt><dd>{selected.note || "Nessuna nota"}</dd></div><div><dt>Informativa privacy</dt><dd>Presa visione registrata il {date(selected.privacy_accepted_at, true)}</dd></div>
        </dl>
      </div>
    </Modal>}
  </>;
}

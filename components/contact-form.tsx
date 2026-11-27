"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Building2, Cake, Check, Clapperboard, Copy, Gem, Heart, Mail, MessageCircle, Mic, PartyPopper, Pencil, Plane, X, Camera, Sparkles, Ellipsis, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { media } from "@/data/media";
import styles from "./contact-form.module.css";

const WHATSAPP = "393713991692";
const EMAIL = "info@flightpr.it";

const events: { value: string; label: string; Icon: LucideIcon }[] = [
  { value: "Matrimonio", label: "Matrimonio", Icon: Heart },
  { value: "Diciottesimo", label: "Diciottesimo", Icon: PartyPopper },
  { value: "Compleanno", label: "Compleanno", Icon: Cake },
  { value: "Anniversario", label: "Anniversario", Icon: Gem },
  { value: "Evento", label: "Evento", Icon: Sparkles },
  { value: "Conferenza", label: "Conferenza", Icon: Mic },
  { value: "Servizi Enterprise", label: "Servizi Enterprise", Icon: Building2 },
  { value: "Altro", label: "Altro", Icon: Ellipsis },
];
const services: { value: string; Icon: LucideIcon }[] = [{ value: "Fotografia", Icon: Camera }, { value: "Video", Icon: Clapperboard }, { value: "Drone", Icon: Plane }];
const channels = ["Messaggio", "Telefonata", "Indifferente"];
const slots = ["Indifferente", "Mattina · 9–12", "Pausa pranzo · 12–14", "Pomeriggio · 14–18", "Sera · 18–20"];

type Key = "type" | "when" | "services" | "contact" | "message" | "review";
const ENTERPRISE = "Servizi Enterprise";
// Enterprise requests skip event details: only contact information and a message.
const flowFor = (type: string): Key[] => (type === ENTERPRISE ? ["type", "contact", "message", "review"] : ["type", "when", "services", "contact", "review"]);

type Data = { company: string; type: string; date: string; undecided: boolean; place: string; services: string[]; note: string; name: string; surname: string; phone: string; email: string; channel: string; slot: string };
const empty: Data = { company: "", type: "", date: "", undecided: false, place: "", services: [], note: "", name: "", surname: "", phone: "", email: "", channel: "Messaggio", slot: "Indifferente" };
const titles: Record<Key, ReactNode> = {
  type: <>Di che si <em>tratta?</em></>,
  when: <>Quando e <em>dove?</em></>,
  services: <>Cosa possiamo <em>raccontare?</em></>,
  contact: <>Informazioni di <em>contatto.</em></>,
  message: <>Il vostro <em>messaggio.</em></>,
  review: <>Tutto <em>pronto.</em></>,
};
const hints: Record<Key, string> = {
  type: "Scegliete l’argomento: ci aiuta a capire da dove partire.",
  when: "Anche solo un’idea va bene: la data si può ancora definire.",
  services: "Selezionate ciò che vi interessa. Possiamo sempre cambiare idea insieme.",
  contact: "Ci servono pochi dati per rispondervi nel modo che preferite.",
  message: "Raccontateci l’esigenza, il progetto o la collaborazione che avete in mente.",
  review: "Controllate il riepilogo e inviateci la richiesta. Vi ricontatteremo nel modo che avete indicato.",
};

function formatDate(value: string) {
  if (!value) return "";
  return new Date(`${value}T12:00:00`).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}
function buildMessage(d: Data) {
  const contact = `Preferisco essere ricontattato/a con ${d.channel === "Indifferente" ? "il canale più comodo per voi" : d.channel === "Telefonata" ? "una breve telefonata" : "un messaggio"}${d.slot !== "Indifferente" ? `, fascia ${d.slot.toLowerCase()}` : ""}.`;
  if (d.type === ENTERPRISE) return [
    `Ciao Flight P.R.! Sono ${d.name} ${d.surname}, ${d.company}.`,
    "Vorrei informazioni sui servizi enterprise.",
    `Messaggio: ${d.note}`,
    contact,
    `Telefono: ${d.phone}${d.email ? ` · Email: ${d.email}` : ""}`,
  ].join("\n");
  const when = d.undecided || !d.date ? "data ancora da definire" : formatDate(d.date);
  return [
    `Ciao Flight P.R.! Sono ${d.name} ${d.surname}.`,
    `Vorrei informazioni per: ${d.type.toLowerCase()}.`,
    `Quando: ${when}${d.place ? ` · Dove: ${d.place}` : ""}`,
    d.services.length ? `Mi interessano: ${d.services.join(", ").toLowerCase()}.` : "",
    d.note ? `Note: ${d.note}` : "",
    `Preferisco essere ricontattato/a con ${d.channel === "Indifferente" ? "il canale più comodo per voi" : d.channel === "Telefonata" ? "una breve telefonata" : "un messaggio"}${d.slot !== "Indifferente" ? `, fascia ${d.slot.toLowerCase()}` : ""}.`,
    `Telefono: ${d.phone}${d.email ? ` · Email: ${d.email}` : ""}`,
  ].filter(Boolean).join("\n");
}

export function ContactForm() {
  const [step, setStep] = useState(0); const [data, setData] = useState<Data>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({});
  const [sent, setSent] = useState<"" | "whatsapp" | "email">(""); const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false); const [received, setReceived] = useState(false); const [sendError, setSendError] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false); const [website, setWebsite] = useState("");
  const requestId = useRef<string | null>(null); const submitting = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null); const first = useRef(true);
  const flow = flowFor(data.type); const steps = flow.length; const last = steps - 1; const key = flow[step]; const enterprise = data.type === ENTERPRISE;
  const goTo = (target: Key) => { if (!sending && !received) setStep(Math.max(flow.indexOf(target), 0)); };
  const message = useMemo(() => buildMessage(data), [data]);
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [step]);
  const set = <K extends keyof Data>(key: K, value: Data[K]) => { setData((d) => ({ ...d, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };

  function validate(at: Key) {
    const next: typeof errors = {};
    if (at === "type" && !data.type) next.type = "Scegliete un argomento per continuare.";
    if (at === "message" && data.note.trim().length < 10) next.note = "Scrivete qualche riga per aiutarci a capire.";
    if (at === "contact") {
      if (enterprise && !data.company.trim()) next.company = "Indicateci l’azienda.";
      if (!data.name.trim()) next.name = "Come vi chiamate?";
      if (!data.surname.trim()) next.surname = "Aggiungete il cognome.";
      if (data.phone.replace(/\D/g, "").length < 6) next.phone = "Inserite un numero di telefono valido.";
      if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) next.email = "Controllate l’indirizzo email.";
    }
    setErrors(next); return !Object.keys(next).length;
  }
  function next(event?: FormEvent) { event?.preventDefault(); if (validate(key)) { setStep((s) => Math.min(s + 1, last)); setSent(""); } }
  const back = () => { setErrors({}); setStep((s) => Math.max(s - 1, 0)); };
  function pickEvent(value: string, pointer: boolean) { set("type", value); if (pointer) setTimeout(() => setStep(1), 260); }
  function toggleService(value: string) { set("services", data.services.includes(value) ? data.services.filter((s) => s !== value) : [...data.services, value]); }
  function sendWhatsApp() { window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener"); setSent("whatsapp"); }
  function sendEmail() { window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Richiesta informazioni · ${data.type}`)}&body=${encodeURIComponent(message)}`; setSent("email"); }
  async function copy() { try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { setCopied(false); } }
  async function submitRequest(event: FormEvent) {
    event.preventDefault(); if (submitting.current || received) return;
    for (const at of flow.filter((item) => item !== "review")) {
      if (!validate(at)) { goTo(at); return; }
    }
    if (!privacyAccepted) { setSendError("Confermate di aver letto l’informativa privacy prima di inviare."); return; }
    submitting.current = true; setSending(true); setSendError("");
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/contact-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, requestId: requestId.current, privacyAccepted, website }) });
      const result = await response.json();
      if (!response.ok || !result.received) throw new Error(result.error || "Invio non riuscito. Riprovate tra poco.");
      setReceived(true);
    } catch (error) { setSendError((error as Error).message || "Invio non riuscito. I dati sono ancora qui: riprovate."); }
    finally { submitting.current = false; setSending(false); }
  }
  function restart() { setData(empty); setStep(0); setSent(""); setErrors({}); setReceived(false); setSendError(""); setPrivacyAccepted(false); setWebsite(""); requestId.current = null; }

  return (
    <div className={styles.screen}>
      <h1 className={styles.srOnly}>Contatta Flight P.R.</h1>
      <header className={styles.bar}>
        <Link href="/" className={styles.logo} aria-label="Flight P.R. — torna al sito"><Image src={media.logo} width={120} height={45} alt="" preload /></Link>
        <div className={styles.progress} role="progressbar" aria-valuemin={1} aria-valuemax={steps} aria-valuenow={step + 1} aria-label={`Passo ${step + 1} di ${steps}`}>
          {Array.from({ length: steps }, (_, i) => <span key={i} className={i <= step ? styles.done : ""} />)}
        </div>
        <span className={styles.count}>{step + 1}/{steps}</span>
        <Link href="/" className={styles.close} aria-label="Chiudi e torna al sito"><X size={20} aria-hidden="true" /></Link>
      </header>

      <div className={styles.stage}>
        <form id="contact-step" onSubmit={key === "review" ? submitRequest : next} noValidate key={step} className={styles.step} aria-live="polite">
          <h2 ref={heading} tabIndex={-1}>{titles[key]}</h2>
        <p className={styles.hint}>{hints[key]}</p>

        {key === "type" && <fieldset className={styles.tiles}><legend className={styles.srOnly}>Di che si tratta</legend>
          {events.map(({ value, label, Icon }) => <label key={value} className={styles.tile}>
            <input type="radio" name="tipo" value={value} checked={data.type === value} onChange={() => set("type", value)} onClick={(e) => pickEvent(value, e.detail > 0)} />
            <Icon size={26} strokeWidth={1.4} aria-hidden="true" /><span>{label}</span>
          </label>)}
          {errors.type && <p className={styles.error} role="alert">{errors.type}</p>}
        </fieldset>}

        {key === "when" && <div className={styles.fields}>
          <label className={styles.field}><span>Data prevista</span>
            <input type="date" value={data.date} disabled={data.undecided} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set("date", e.target.value)} />
          </label>
          <label className={styles.check}><input type="checkbox" checked={data.undecided} onChange={(e) => { set("undecided", e.target.checked); if (e.target.checked) set("date", ""); }} /><span>La data non è ancora definita</span></label>
          <label className={styles.field}><span>Dove si svolgerà? <small>(facoltativo)</small></span>
            <input value={data.place} maxLength={120} autoComplete="off" placeholder="Città, location o zona" onChange={(e) => set("place", e.target.value)} />
          </label>
        </div>}

        {key === "services" && <div className={styles.fields}>
          <fieldset className={styles.chips}><legend>Servizi di interesse <small>(facoltativo)</small></legend>
            {services.map(({ value, Icon }) => <label key={value} className={styles.chip}><input type="checkbox" checked={data.services.includes(value)} onChange={() => toggleService(value)} /><Icon size={18} aria-hidden="true" />{value}</label>)}
          </fieldset>
          <label className={styles.field}><span>Qualcosa che vorreste farci sapere? <small>(facoltativo)</small></span>
            <textarea rows={4} maxLength={1000} value={data.note} placeholder="Numero di invitati, stile che amate, idee…" onChange={(e) => set("note", e.target.value)} />
          </label>
        </div>}

        {key === "contact" && <div className={styles.fields}>
          <div className={styles.row}>
            <Field label="Nome" error={errors.name}><input value={data.name} maxLength={80} autoComplete="given-name" aria-invalid={!!errors.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Cognome" error={errors.surname}><input value={data.surname} maxLength={80} autoComplete="family-name" aria-invalid={!!errors.surname} onChange={(e) => set("surname", e.target.value)} /></Field>
          </div>
          {enterprise && <Field label="Azienda" error={errors.company}><input value={data.company} maxLength={160} autoComplete="organization" aria-invalid={!!errors.company} onChange={(e) => set("company", e.target.value)} /></Field>}
          <div className={styles.row}>
            <Field label="Telefono" error={errors.phone}><input type="tel" maxLength={50} inputMode="tel" value={data.phone} autoComplete="tel" placeholder="+39" aria-invalid={!!errors.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Email" optional error={errors.email}><input type="email" value={data.email} autoComplete="email" aria-invalid={!!errors.email} onChange={(e) => set("email", e.target.value)} /></Field>
          </div>
          <fieldset className={styles.chips}><legend>Come preferite essere ricontattati?</legend>
            {channels.map((c) => <label key={c} className={styles.chip}><input type="radio" name="canale" checked={data.channel === c} onChange={() => set("channel", c)} />{c}</label>)}
          </fieldset>
          <fieldset className={styles.chips}><legend>In quale fascia oraria?</legend>
            {slots.map((s) => <label key={s} className={styles.chip}><input type="radio" name="fascia" checked={data.slot === s} onChange={() => set("slot", s)} />{s}</label>)}
          </fieldset>
        </div>}

        {key === "message" && <div className={styles.fields}>
          <Field label="Il vostro messaggio" error={errors.note}><textarea rows={8} maxLength={2000} value={data.note} placeholder="Di cosa avete bisogno? Raccontateci l’azienda, il progetto e i tempi che avete in mente…" aria-invalid={!!errors.note} onChange={(e) => set("note", e.target.value)} /></Field>
        </div>}

        {key === "review" && <div className={styles.review}>
          <fieldset className={styles.reviewFields} disabled={sending || received}><dl>
            <Row label="Argomento" value={data.type} onEdit={() => goTo("type")} />
            {!enterprise && <Row label="Quando" value={data.undecided || !data.date ? "Da definire" : formatDate(data.date)} onEdit={() => goTo("when")} />}
            {!enterprise && data.place && <Row label="Dove" value={data.place} onEdit={() => goTo("when")} />}
            {!enterprise && data.services.length > 0 && <Row label="Servizi" value={data.services.join(" · ")} onEdit={() => goTo("services")} />}
            {enterprise && <Row label="Azienda" value={data.company} onEdit={() => goTo("contact")} />}
            {data.note && <Row label={enterprise ? "Messaggio" : "Note"} value={data.note} onEdit={() => goTo(enterprise ? "message" : "services")} />}
            <Row label="Contatto" value={`${data.name} ${data.surname} · ${data.phone}${data.email ? ` · ${data.email}` : ""}`} onEdit={() => goTo("contact")} />
            <Row label="Ricontatto" value={`${data.channel}${data.slot !== "Indifferente" ? ` · ${data.slot}` : ""}`} onEdit={() => goTo("contact")} />
          </dl></fieldset>
          {!received && <>
            <label className={styles.privacy}><input type="checkbox" checked={privacyAccepted} disabled={sending} onChange={(event) => { setPrivacyAccepted(event.target.checked); setSendError(""); }}/><span>Ho letto l’<a href="/privacy" target="_blank" rel="noreferrer">informativa privacy</a> sul trattamento dei dati per rispondere alla richiesta.</span></label>
            <label className={styles.honeypot} aria-hidden="true">Sito web<input value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off"/></label>
            <div className={styles.send}><button type="submit" className={styles.primary} disabled={sending}><Mail size={20} aria-hidden="true"/>{sending ? "Invio in corso…" : "Invia richiesta"}</button></div>
          </>}
          {sendError && <p className={styles.error} role="alert">{sendError}</p>}
          {received && <><p className={styles.success} role="status"><Check size={20} aria-hidden="true"/>Richiesta ricevuta! Il team vi ricontatterà secondo le preferenze indicate.</p>
          <p className={styles.note}>Se preferite, potete anche proseguire la conversazione su WhatsApp o via email.</p>
          <div className={styles.send}>
            <button type="button" className={styles.whatsapp} onClick={sendWhatsApp}><MessageCircle size={20} aria-hidden="true" />Invia su WhatsApp</button>
            <button type="button" className={styles.secondary} onClick={sendEmail}><Mail size={18} aria-hidden="true" />Invia via email</button>
            <button type="button" className={styles.ghost} onClick={copy}>{copied ? <><Check size={16} aria-hidden="true" />Copiato</> : <><Copy size={16} aria-hidden="true" />Copia il messaggio</>}</button>
          </div>
          <p className={styles.note} role="status">{sent === "whatsapp" ? "Si è aperto WhatsApp con il messaggio già scritto: premete invio per mandarcelo. Vi rispondiamo il prima possibile." : sent === "email" ? "Si è aperta la vostra app di posta con la richiesta già compilata: premete invia." : "Il messaggio si apre già scritto nell’app che scegliete: non dovete riscrivere nulla."}</p>
          <button type="button" className={styles.link} onClick={restart}>Nuova richiesta</button></>}
        </div>}

        </form>
      </div>

      <footer className={styles.foot}>
        <button type="button" className={styles.backBtn} onClick={back} disabled={step === 0 || sending || received}><ArrowLeft size={18} aria-hidden="true" />Indietro</button>
        <nav className={styles.direct} aria-label="Contatti diretti">
          <span>Preferite parlarci subito?</span>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href="tel:+393713991692">+39 371 399 1692</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </nav>
        {step < last && <div className={styles.actions}>
          {(key === "when" || key === "services") && <button type="button" className={styles.skip} onClick={() => setStep((s) => s + 1)}>Salta</button>}
          <button type="submit" form="contact-step" className={styles.next}>{step === last - 1 ? "Vedi il riepilogo" : "Continua"} <ArrowRight size={18} aria-hidden="true" /></button>
        </div>}
      </footer>
    </div>
  );
}
function Field({ label, optional, error, children }: { label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return <label className={styles.field}><span>{label}{optional && <small> (facoltativo)</small>}</span>{children}{error && <em className={styles.error} role="alert">{error}</em>}</label>;
}
function Row({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return <div><dt>{label}</dt><dd>{value}</dd><button type="button" onClick={onEdit} aria-label={`Modifica ${label.toLowerCase()}`}><Pencil size={14} aria-hidden="true" /></button></div>;
}

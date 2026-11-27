"use client";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Eye, EyeOff, ImagePlus, Plus, RefreshCw, Save, Search, Star, Trash2, Upload, X } from "lucide-react";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { AlbumPhoto } from "@/data/projects";
import { albumEditorial } from "@/lib/portfolio/editorial";
import { albumSchema, albumSlug, MAX_ALBUM_PHOTOS, type AlbumInput, type PortfolioAlbum } from "@/lib/portfolio/schema";
import { SITE_ORIGIN } from "@/lib/site-origins";
import { api, Empty, Modal, Skeleton } from "./ui";
import { MediaUpload, uploadSiteImage } from "./media-upload";

type Filter = "all" | "published" | "draft";
const OCCASIONS = ["Matrimonio", "Diciottesimo", "Compleanno", "Evento", "Moda e passerella"];
// Survives navigation between sections, so the list paints instantly and refreshes in the background.
let albumsCache: PortfolioAlbum[] | null = null;
const byPosition = (a: PortfolioAlbum, b: PortfolioAlbum) => a.position - b.position;
const toInput = (album: PortfolioAlbum, patch: Partial<AlbumInput> = {}): AlbumInput => ({ slug: album.slug, title: album.title, occasion: album.occasion, ...albumEditorial(album), cover: album.cover, images: album.images, status: album.status, position: album.position, ...patch });

export function PortfolioManager() {
  const [albums, setAlbumsState] = useState<PortfolioAlbum[] | null>(albumsCache);
  const [error, setError] = useState(""); const [toast, setToast] = useState(""); const [refreshing, setRefreshing] = useState(false);
  const [editor, setEditor] = useState<PortfolioAlbum | "new" | null>(null); const [busyId, setBusyId] = useState("");
  const [query, setQuery] = useState(""); const [filter, setFilter] = useState<Filter>("all"); const deferred = useDeferredValue(query);
  const setAlbums = useCallback((next: PortfolioAlbum[] | ((current: PortfolioAlbum[]) => PortfolioAlbum[])) => {
    setAlbumsState((current) => { const value = typeof next === "function" ? next(current || []) : next; albumsCache = value; return value; });
  }, []);
  const load = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try { setAlbums(await api<PortfolioAlbum[]>("albums")); setError(""); }
    catch (e) { if (!silent || !albumsCache) setError((e as Error).message); }
    finally { setRefreshing(false); }
  }, [setAlbums]);
  useEffect(() => {
    let alive = true;
    api<PortfolioAlbum[]>("albums").then((rows) => { if (alive) { setAlbums(rows); setError(""); } }).catch((e) => { if (alive && !albumsCache) setError((e as Error).message); });
    const onFocus = () => { if (document.visibilityState === "visible") void load(true); };
    document.addEventListener("visibilitychange", onFocus); window.addEventListener("focus", onFocus);
    return () => { alive = false; document.removeEventListener("visibilitychange", onFocus); window.removeEventListener("focus", onFocus); };
  }, [load, setAlbums]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 4500); return () => clearTimeout(timer); }, [toast]);

  const list = useMemo(() => albums || [], [albums]);
  const counts = useMemo(() => ({ all: list.length, published: list.filter((a) => a.status === "published").length, draft: list.filter((a) => a.status === "draft").length }), [list]);
  const visible = useMemo(() => { const q = deferred.trim().toLowerCase(); return list.filter((a) => (filter === "all" || a.status === filter) && (!q || `${a.title} ${a.occasion}`.toLowerCase().includes(q))); }, [list, filter, deferred]);
  const canReorder = filter === "all" && !deferred.trim();

  function replace(album: PortfolioAlbum) { setAlbums((current) => [...current.filter((item) => item.id !== album.id), album].sort(byPosition)); }
  async function remove(album: PortfolioAlbum) {
    if (!confirm(`Eliminare l’album “${album.title}” dal portfolio? Le fotografie degli altri album non verranno modificate.`)) return;
    setBusyId(album.id); setError(""); const previous = list;
    setAlbums((current) => current.filter((item) => item.id !== album.id));
    try { await api(`albums?id=${album.id}&updated_at=${encodeURIComponent(album.updated_at)}`, "DELETE"); setToast("Album eliminato dal portfolio."); }
    catch (e) { setAlbums(previous); setError((e as Error).message); } finally { setBusyId(""); }
  }
  async function toggle(album: PortfolioAlbum) {
    const status = album.status === "published" ? "draft" : "published";
    if (status === "published" && (!album.cover || !album.images.length)) { setError("Per pubblicare servono una copertina e almeno una fotografia. Apri l’album per completarlo."); return; }
    setBusyId(album.id); setError(""); const previous = list;
    setAlbums((current) => current.map((item) => item.id === album.id ? { ...item, status } : item));
    try { const saved = await api<PortfolioAlbum>(`albums?id=${album.id}`, "PATCH", { ...toInput(album, { status }), updated_at: album.updated_at }); replace(saved); setToast(status === "published" ? "Album pubblicato sul sito." : "Album ritirato: ora è una bozza."); }
    catch (e) { setAlbums(previous); setError((e as Error).message); } finally { setBusyId(""); }
  }
  async function move(album: PortfolioAlbum, direction: -1 | 1) {
    const index = list.findIndex((item) => item.id === album.id); const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const order = [...list]; [order[index], order[target]] = [order[target], order[index]];
    const changes = order.map((item, position) => ({ item, position })).filter(({ item, position }) => item.position !== position);
    const previous = list; setError("");
    setAlbums(order.map((item, position) => ({ ...item, position })));
    try {
      const saved = await Promise.all(changes.map(({ item, position }) => api<PortfolioAlbum>(`albums?id=${item.id}`, "PATCH", { ...toInput(item, { position }), updated_at: item.updated_at })));
      setAlbums((current) => current.map((item) => saved.find((s) => s.id === item.id) || item).sort(byPosition));
    } catch (e) { setAlbums(previous); setError((e as Error).message); void load(true); }
  }

  const filters: [Filter, string][] = [["all", "Tutti"], ["published", "Pubblicati"], ["draft", "Bozze"]];
  return <>
    <div className="staff-page-heading"><div><h1>Portfolio e album</h1></div><div className="staff-heading-actions"><button className="staff-icon-button" onClick={() => void load()} disabled={refreshing} aria-label="Aggiorna album"><RefreshCw size={18} className={refreshing ? "staff-spin" : ""}/></button><button className="staff-button" disabled={!albums} onClick={() => setEditor("new")}><Plus size={17}/> Nuovo album</button></div></div>
    {error && <div className="staff-error staff-page-error" role="alert">{error}<button className="staff-text-button" onClick={() => void load()}>Riprova</button></div>}
    {!albums ? (error ? null : <Skeleton/>) : !albums.length ? <section className="staff-card"><Empty title="Nessun album" copy="Crea il primo album: titolo, uno ZIP di fotografie e la copertina." action={<button className="staff-button" onClick={() => setEditor("new")}><Plus size={16}/> Nuovo album</button>}/></section> : <>
      <div className="staff-album-toolbar">
        <label className="staff-search"><Search size={17}/><input aria-label="Cerca album" placeholder="Cerca per titolo o categoria…" value={query} onChange={(e) => setQuery(e.target.value)}/></label>
        <div className="staff-segmented" role="group" aria-label="Filtra per stato">{filters.map(([key, label]) => <button key={key} aria-pressed={filter === key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)}>{label}<span>{counts[key]}</span></button>)}</div>
      </div>
      {!visible.length ? <section className="staff-card"><Empty title="Nessun album trovato" copy="Prova a cambiare la ricerca o il filtro."/></section> : <div className="staff-album-grid">{visible.map((album) => { const index = list.indexOf(album); const busy = busyId === album.id; return <article className={`staff-card staff-album-card ${busy ? "is-busy" : ""}`} key={album.id}>
        <button className="staff-album-cover" onClick={() => setEditor(album)} aria-label={`Modifica ${album.title}`}>
          {album.cover ? <Image src={album.cover} alt="" fill unoptimized sizes="(max-width: 700px) 100vw, 33vw"/> : <ImagePlus size={30}/>}
          <span className={`staff-album-chip ${album.status}`}>{album.status === "published" ? "Pubblicato" : "Bozza"}</span><span className="staff-album-count">{album.images.length} foto</span>
        </button>
        <div className="staff-album-info"><div><h2>{album.title}</h2><p>{album.occasion}</p></div>
          <div className="staff-album-actions">
            {canReorder && <div className="staff-album-order"><button className="staff-icon-button" disabled={busy || index === 0} onClick={() => void move(album, -1)} aria-label={`Sposta ${album.title} prima`}><ArrowLeft size={15}/></button><button className="staff-icon-button" disabled={busy || index === list.length - 1} onClick={() => void move(album, 1)} aria-label={`Sposta ${album.title} dopo`}><ArrowRight size={15}/></button></div>}
            <button className="staff-text-button" disabled={busy} onClick={() => void toggle(album)}>{album.status === "published" ? <><EyeOff size={15}/>Ritira</> : <><Eye size={15}/>Pubblica</>}</button>
            {album.status === "published" && <a className="staff-icon-button" href={`${SITE_ORIGIN}/portfolio/${album.slug}`} target="_blank" rel="noreferrer" aria-label={`Apri ${album.title} sul sito`}><ArrowUpRight size={16}/></a>}
            <button className="staff-icon-button staff-danger" onClick={() => void remove(album)} disabled={busy} aria-label={`Elimina ${album.title}`}><Trash2 size={16}/></button>
          </div></div>
      </article>; })}</div>}
    </>}
    {editor && <AlbumEditor key={editor === "new" ? "new" : editor.id} album={editor === "new" ? undefined : editor} nextPosition={Math.max(-1, ...list.map((album) => album.position)) + 1} onClose={() => setEditor(null)} onSaved={(album) => { replace(album); setEditor(null); setToast(album.status === "published" ? "Album pubblicato. Le modifiche sono già visibili sul sito." : "Bozza salvata. L’album non è visibile sul sito."); }}/>}
    {toast && <div className="staff-toast" role="status"><Check size={17}/>{toast}</div>}
  </>;
}

function AlbumEditor({ album, nextPosition, onClose, onSaved }: { album?: PortfolioAlbum; nextPosition: number; onClose: () => void; onSaved: (album: PortfolioAlbum) => void }) {
  const [form, setForm] = useState<AlbumInput>(() => ({ title: album?.title || "", slug: album?.slug || "", occasion: album?.occasion || "Matrimonio", ...(album ? albumEditorial(album) : { description: "", seo_title: "", seo_description: "" }), cover: album?.cover || "", images: album?.images || [], status: album?.status || "draft", position: album?.position ?? nextPosition }));
  const [initial] = useState(() => JSON.stringify(form));
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [mediaBusy, setMediaBusy] = useState(false);
  const [replace, setReplace] = useState(false); const [progress, setProgress] = useState<{ done: number; total: number; name: string } | null>(null);
  const [imported, setImported] = useState(""); const [slugEdited, setSlugEdited] = useState(Boolean(album));
  const [dragIndex, setDragIndex] = useState<number | null>(null); const [overIndex, setOverIndex] = useState<number | null>(null); const [fileDrag, setFileDrag] = useState(false);
  const cancel = useRef(false); const zipInput = useRef<HTMLInputElement>(null); const photoInput = useRef<HTMLInputElement>(null);
  const locked = busy || mediaBusy || Boolean(progress);
  const dirty = JSON.stringify(form) !== initial;
  useEffect(() => {
    if (!dirty && !locked) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, locked]);
  function close() { if (locked) return; if (!dirty || confirm("Chiudere l’editor? Le modifiche non salvate andranno perse.")) onClose(); }
  function set<K extends keyof AlbumInput>(key: K, value: AlbumInput[K]) { setForm((current) => ({ ...current, [key]: value })); }
  function addPhotos(photos: AlbumPhoto[], replacing = false) {
    setForm((current) => {
      const images = replacing ? photos : [...current.images, ...photos];
      return { ...current, images, cover: !current.cover || replacing ? images[0]?.src || "" : current.cover };
    });
  }
  async function importZip(file?: File) {
    if (!file) return;
    setError(""); setImported(""); cancel.current = false; setProgress({ done: 0, total: 0, name: "Lettura dell’archivio…" });
    try {
      const { albumZipEntries, extractAlbumPhoto } = await import("@/lib/portfolio/zip");
      const entries = await albumZipEntries(file);
      if (entries.length + (replace ? 0 : form.images.length) > MAX_ALBUM_PHOTOS) throw new Error(`L’album può contenere al massimo ${MAX_ALBUM_PHOTOS} fotografie.`);
      const photos: AlbumPhoto[] = [];
      for (const entry of entries) {
        if (cancel.current) throw new Error("Importazione annullata. Le fotografie dell’album non sono state modificate.");
        setProgress({ done: photos.length, total: entries.length, name: entry.name });
        try {
          const photo = await extractAlbumPhoto(entry);
          const image = await uploadSiteImage(photo);
          photos.push({ src: image.url, alt: photo.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 300) });
        } catch (e) { throw new Error(`${entry.name}: ${(e as Error).message}`); }
      }
      if (cancel.current) throw new Error("Importazione annullata. Le fotografie dell’album non sono state modificate.");
      addPhotos(photos, replace); setImported(`${photos.length} fotografie importate e convertite in WebP.`);
    } catch (e) { setError((e as Error).message); }
    finally { setProgress(null); }
  }
  async function importPhotos(files: FileList | File[] | null) {
    if (!files?.length) return;
    setError(""); setImported(""); cancel.current = false;
    if (files.length + form.images.length > MAX_ALBUM_PHOTOS) { setError(`Massimo ${MAX_ALBUM_PHOTOS} fotografie per album.`); return; }
    const photos: AlbumPhoto[] = [];
    try {
      setProgress({ done: 0, total: files.length, name: "Preparazione…" });
      for (const file of Array.from(files)) {
        if (cancel.current) throw new Error("Caricamento annullato. L’album non è stato modificato.");
        setProgress({ done: photos.length, total: files.length, name: file.name });
        const image = await uploadSiteImage(file); photos.push({ src: image.url, alt: file.name.replace(/\.[^.]+$/, "").slice(0, 300) });
      }
      if (cancel.current) throw new Error("Caricamento annullato. L’album non è stato modificato.");
      addPhotos(photos); setImported(`${photos.length} fotografie aggiunte.`);
    } catch (e) { setError((e as Error).message); } finally { setProgress(null); }
  }
  function dropFiles(files: FileList) {
    if (locked || !files.length) return;
    const list = Array.from(files);
    if (list.length === 1 && /\.zip$/i.test(list[0].name)) void importZip(list[0]); else void importPhotos(list.filter((file) => file.type.startsWith("image/")));
  }
  function reorder(from: number, to: number) {
    if (from === to) return;
    setForm((current) => { const images = [...current.images]; const [moved] = images.splice(from, 1); images.splice(to, 0, moved); return { ...current, images }; });
  }
  function removePhoto(index: number) {
    setForm((current) => { const removed = current.images[index]; const images = current.images.filter((_, i) => i !== index); return { ...current, images, cover: current.cover === removed.src ? images[0]?.src || "" : current.cover }; });
  }
  async function save(status: AlbumInput["status"]) {
    setError("");
    const result = albumSchema.safeParse({ ...form, status });
    if (!result.success) { setError(result.error.issues.map((issue) => issue.message).join(" · ")); return; }
    setBusy(true);
    try { onSaved(await api<PortfolioAlbum>(album ? `albums?id=${album.id}` : "albums", album ? "PATCH" : "POST", { ...result.data, ...(album ? { updated_at: album.updated_at } : {}) })); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  const published = album?.status === "published";
  return <Modal title={album ? album.title : "Nuovo album"} onClose={close} wide>
    <div className="staff-album-editor">
      <aside className="staff-album-side">
        <fieldset disabled={locked} className="staff-album-fields">
          <label>Titolo<input value={form.title} maxLength={160} placeholder="Es. Matrimonio all’aperto" onChange={(e) => { const title = e.target.value; setForm((current) => ({ ...current, title, ...(!slugEdited ? { slug: albumSlug(title) } : {}) })); }}/></label>
          <label>Categoria<input list="album-occasions" value={form.occasion} maxLength={120} onChange={(e) => set("occasion", e.target.value)} placeholder="Matrimonio, compleanno, moda…"/><datalist id="album-occasions">{OCCASIONS.map((o) => <option key={o} value={o}/>)}</datalist></label>
          <label>Racconto del progetto<textarea rows={7} maxLength={6000} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Descrivi il progetto: occasione, fotografie, contributo del team e dettagli pubblicabili."/><small>Compare nell’album. Separa i paragrafi con una riga vuota; inserisci solo informazioni reali e pubblicabili.</small></label>
          <label>Indirizzo<input value={form.slug} maxLength={100} onChange={(e) => { setSlugEdited(true); set("slug", e.target.value); }}/><small>/portfolio/{form.slug || "nome-album"}{album && " · Cambiandolo, il vecchio link non sarà più disponibile."}</small></label>
        </fieldset>
        <details className="staff-album-advanced"><summary>Anteprima nei motori di ricerca</summary><fieldset disabled={locked} className="staff-album-fields">
          <label>Titolo SEO<input value={form.seo_title} maxLength={160} onChange={(e) => set("seo_title", e.target.value)} placeholder={`${form.title || "Titolo del progetto"} — Album fotografico`}/><small>Il nome Flight P.R. viene aggiunto dal sito.</small></label>
          <label>Descrizione SEO<textarea rows={4} value={form.seo_description} maxLength={320} onChange={(e) => set("seo_description", e.target.value)} placeholder="Riassumi in una o due frasi il contenuto di questo album."/><small>Usata anche quando condividi il link. La copertina è l’immagine di anteprima.</small></label>
        </fieldset></details>
        <div className="staff-album-cover-card"><span className="staff-media-label">Copertina</span><div className="staff-album-cover-preview">{form.cover ? <Image src={form.cover} alt="" fill unoptimized sizes="320px"/> : <span><ImagePlus size={24}/>Scegli una foto con la stella</span>}</div></div>
        <details className="staff-album-advanced"><summary>Usa un’altra immagine come copertina</summary><fieldset disabled={locked && !mediaBusy} className="staff-album-fields"><MediaUpload label="Copertina personalizzata" value={form.cover} onChange={(url) => set("cover", url)} onBusyChange={setMediaBusy} onError={setError}/></fieldset></details>
      </aside>
      <section className={`staff-album-main ${fileDrag ? "is-dragging" : ""}`}
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setFileDrag(true); } }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFileDrag(false); }}
        onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setFileDrag(false); dropFiles(e.dataTransfer.files); } }}>
        <div className="staff-album-bar"><h3>Fotografie <span>{form.images.length}</span></h3>
          <div className="staff-inline-actions">
            {form.images.length > 0 && <label className="staff-form-checkbox staff-album-replace"><input type="checkbox" checked={replace} disabled={locked} onChange={(e) => setReplace(e.target.checked)}/>Sostituisci con lo ZIP</label>}
            <button type="button" className="staff-button staff-button-light" disabled={locked} onClick={() => photoInput.current?.click()}><Plus size={16}/>Foto</button>
            <button type="button" className="staff-button" disabled={locked} onClick={() => zipInput.current?.click()}><Upload size={16}/>Carica ZIP</button>
          </div></div>
        <input ref={zipInput} type="file" accept=".zip,application/zip" className="staff-sr-only" aria-label="Archivio ZIP fotografie" disabled={locked} onChange={(e) => { void importZip(e.target.files?.[0]); e.currentTarget.value = ""; }}/>
        <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="staff-sr-only" aria-label="Fotografie album" disabled={locked} onChange={(e) => { void importPhotos(e.target.files); e.currentTarget.value = ""; }}/>
        {error && <p className="staff-error" role="alert">{error}</p>}
        {progress && <div className="staff-album-progress" role="status" aria-live="polite"><div><strong>{progress.total ? `${progress.done} / ${progress.total}` : "Preparazione"}</strong><span>{progress.name}</span></div><progress value={progress.done} max={progress.total || 1}/><button type="button" className="staff-text-button" onClick={() => { cancel.current = true; }}>Annulla</button></div>}
        {imported && !progress && <p className="staff-success" role="status">{imported}</p>}
        {!form.images.length ? <button type="button" className="staff-album-drop" disabled={locked} onClick={() => zipInput.current?.click()}><ImagePlus size={30}/><strong>Trascina qui uno ZIP o le fotografie</strong><span>ZIP fino a 1 GB · massimo {MAX_ALBUM_PHOTOS} foto · JPG, PNG, WebP, AVIF fino a 25 MB, anche in sottocartelle</span></button> : <>
          <p className="staff-form-hint">Trascina le foto per cambiare l’ordine. Tocca la stella per scegliere la copertina.</p>
          <div className="staff-album-photos">{form.images.map((photo, index) => <article key={photo.src} draggable={!locked} className={`${dragIndex === index ? "is-dragging" : ""} ${overIndex === index && dragIndex !== index ? "is-over" : ""}`}
            onDragStart={(e) => { setDragIndex(index); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(index)); }}
            onDragOver={(e) => { if (dragIndex !== null) { e.preventDefault(); setOverIndex(index); } }}
            onDrop={(e) => { if (dragIndex !== null) { e.preventDefault(); e.stopPropagation(); reorder(dragIndex, index); } setDragIndex(null); setOverIndex(null); }}
            onDragEnd={() => { setDragIndex(null); setOverIndex(null); }}>
            <div className="staff-album-photo"><Image src={photo.src} alt={photo.alt} fill unoptimized loading="lazy" draggable={false} sizes="220px"/>
              <span className="staff-album-index">{index + 1}</span>{form.cover === photo.src && <span className="staff-album-cover-badge">Copertina</span>}
              <div className="staff-album-tools">
                <button type="button" className={form.cover === photo.src ? "active" : ""} disabled={locked} onClick={() => set("cover", photo.src)} aria-label={`Usa la foto ${index + 1} come copertina`} aria-pressed={form.cover === photo.src}><Star size={15}/></button>
                <button type="button" disabled={locked || index === 0} onClick={() => reorder(index, index - 1)} aria-label={`Sposta foto ${index + 1} prima`}><ArrowLeft size={15}/></button>
                <button type="button" disabled={locked || index === form.images.length - 1} onClick={() => reorder(index, index + 1)} aria-label={`Sposta foto ${index + 1} dopo`}><ArrowRight size={15}/></button>
                <button type="button" className="danger" disabled={locked} onClick={() => removePhoto(index)} aria-label={`Rimuovi foto ${index + 1}`}><X size={15}/></button>
              </div></div>
            <label className="staff-sr-only" htmlFor={`album-alt-${index}`}>Descrizione foto {index + 1}</label><input id={`album-alt-${index}`} value={photo.alt} maxLength={300} disabled={locked} placeholder="Descrizione" onChange={(e) => set("images", form.images.map((item, i) => i === index ? { ...item, alt: e.target.value } : item))}/>
          </article>)}</div></>}
      </section>
      <footer className="staff-album-footer">
        <span className="staff-muted">{busy ? "Salvataggio in corso…" : dirty ? "Modifiche non salvate" : album ? "Nessuna modifica" : ""}</span>
        <div className="staff-inline-actions"><button type="button" className="staff-button staff-button-light" disabled={locked} onClick={close}>Annulla</button><button type="button" className="staff-button staff-button-light" disabled={locked} onClick={() => save("draft")}><Save size={16}/>{published ? "Ritira e salva" : "Salva bozza"}</button><button type="button" className="staff-button" disabled={locked} onClick={() => save("published")}><ArrowUpRight size={16}/>{published ? "Salva e aggiorna sito" : "Pubblica"}</button></div>
      </footer>
    </div>
  </Modal>;
}

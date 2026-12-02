import Link from "next/link";
import { adminDb, requireStaff } from "@/lib/intranet/server";
import { PageStore } from "@/lib/site-pages/store";

export default async function SitePages({ searchParams }: { searchParams: Promise<{ offset?: string }> }) {
  const { profile } = await requireStaff();
  const raw = Number((await searchParams).offset || 0); const offset = Number.isSafeInteger(raw) && raw >= 0 ? raw : 0;
  const pages = await new PageStore(adminDb(), profile.id).list(offset, 50);
  return <section><h1>Pagine del sito</h1><p>Crea e aggiorna le pagine con il collegamento Flight P.R. in ChatGPT Work. Le bozze restano private fino alla pubblicazione.</p><p><Link className="staff-button" href="/intranet/mcp">Collegamenti ChatGPT</Link></p>
    {pages.length === 0 && <p>Nessuna pagina in questo elenco.</p>}
    <div className="staff-table-wrap"><table className="staff-table"><thead><tr><th>Pagina</th><th>Percorso</th><th>Stato</th><th>Versione</th><th>Anteprima</th></tr></thead><tbody>{pages.map((page) => <tr key={page.id}><td>{page.title}</td><td>/{page.slug}</td><td>{page.status === "published" ? "Pubblicata" : "Bozza"}</td><td>{page.version}</td><td><Link href={`/intranet/pages/${page.id}`}>Apri bozza</Link></td></tr>)}</tbody></table></div>
    <p>{offset > 0 && <Link href={`/intranet/pages?offset=${Math.max(0, offset - 50)}`}>Precedenti </Link>}{pages.length === 50 && <Link href={`/intranet/pages?offset=${offset + 50}`}>Successive</Link>}</p>
  </section>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { SitePageContent } from "@/components/site-page";
import { adminDb, ApiError, requireStaff } from "@/lib/intranet/server";
import { PageStore } from "@/lib/site-pages/store";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = { title: "Anteprima pagina", robots: { index: false, follow: false } };
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!z.uuid().safeParse(id).success) notFound();
  const { profile } = await requireStaff();
  let page;
  try { page = await new PageStore(adminDb(), profile.id).get(id); }
  catch (error) { if (error instanceof ApiError && error.status === 404) notFound(); throw error; }
  return <div><p><Link href="/intranet/pages">← Pagine del sito</Link></p><h1>Anteprima della bozza</h1><p>Versione {page.version} · {page.published ? "La versione online può essere diversa da questa bozza." : "Questa pagina non è ancora pubblica."}</p>{page.published && <p><a href={absoluteUrl(`/${page.slug}`)} target="_blank" rel="noreferrer">Apri la versione pubblicata ↗</a></p>}<SitePageContent content={page.draft}/></div>;
}

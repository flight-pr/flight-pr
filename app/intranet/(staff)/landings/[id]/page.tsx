import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LandingView } from "@/components/intranet/landing-view";
import { adminDb, ApiError, requireStaff } from "@/lib/intranet/server";
import { LandingStore } from "@/lib/mcp/landings";
import { publicLandingUrl } from "@/lib/site-origins";

export const metadata: Metadata = { title: "Anteprima Proposta web", robots: { index: false, follow: false } };
export default async function LandingPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!z.uuid().safeParse(id).success) notFound();
  await requireStaff();
  let landing;
  try { landing = await new LandingStore(adminDb()).get(id); }
  catch (error) { if (error instanceof ApiError && error.status === 404) notFound(); throw error; }
  return <section><p><Link href="/intranet/landings">← Landing pages</Link></p><h1>Anteprima Proposta web</h1><p>{landing.status === "draft" ? "Bozza privata: il link pubblico non è ancora disponibile." : "Questa proposta è pubblicata su app.flightpr.it."}</p><p>Le proposte sono escluse dalla sitemap e hanno l’indicazione noindex.</p>{landing.status === "published" && <p><a href={publicLandingUrl(landing.slug)} target="_blank" rel="noreferrer">Apri la proposta pubblicata ↗</a></p>}<LandingView landing={landing} embedded/></section>;
}

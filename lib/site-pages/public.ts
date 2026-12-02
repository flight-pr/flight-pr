import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import type { PageContent } from "./schema";

export type PublicSitePage = { id: string; slug: string; published: PageContent; published_at: string };
function publicDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) } }) : null;
}
function check(error: { code?: string } | null) {
  // Existing deployments remain usable before the CMS migration is installed.
  if (error && !["PGRST205", "42P01"].includes(error.code || "")) throw new Error("Pagine del sito temporaneamente non disponibili.");
}
export const publicSitePage = cache(async (slug: string): Promise<PublicSitePage | null> => {
  const db = publicDb(); if (!db) return null;
  const { data, error } = await db.from("published_site_pages").select("*").eq("slug", slug).maybeSingle();
  check(error); return data as PublicSitePage | null;
});
export async function publishedSitePages(): Promise<Pick<PublicSitePage, "slug" | "published_at">[]> {
  const db = publicDb(); if (!db) return [];
  const pages: Pick<PublicSitePage, "slug" | "published_at">[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("published_site_pages").select("slug,published_at").order("slug").range(offset, offset + 499);
    check(error); if (error) return [];
    pages.push(...(data || []));
    if (!data || data.length < 500) return pages;
  }
}

import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { projects, type Project } from "@/data/projects";
import { PORTFOLIO_CACHE_TAG } from "./cache";

// Render per request, with a shared public-data cache expired on each staff edit.
// Only use the bundled albums if the database has not been configured/migrated.
export const publishedProjects = cache(async (): Promise<Project[]> => {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return projects;
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: "force-cache", next: { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] } }) } });
  const { data, error } = await db.from("portfolio_albums").select("*").eq("status", "published").order("position").order("created_at");
  if (error?.code === "PGRST205" || error?.code === "42P01") return projects;
  if (error) throw new Error("Portfolio temporaneamente non disponibile.");
  return data as Project[];
});
export async function publishedProject(slug: string) { return (await publishedProjects()).find((album) => album.slug === slug); }

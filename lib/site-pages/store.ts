import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError, dbError } from "@/lib/intranet/server";
import { createPageSchema, pageContentSchema, type SitePage, updatePageSchema, pageVersionSchema } from "./schema";

export class PageStore {
  constructor(private db: SupabaseClient, private actor: string) {}
  async list(offset = 0, limit = 50) {
    const result = await this.db.from("site_pages").select("id,slug,title:draft->>title,version,published_at,updated_at").order("created_at", { ascending: false }).order("id").range(offset, offset + limit - 1);
    dbError(result.error);
    return (result.data || []).map((page) => ({ id: page.id as string, slug: page.slug as string, title: page.title as string, status: page.published_at ? "published" : "draft", version: page.version as number, updated_at: page.updated_at as string }));
  }
  async get(id: string): Promise<SitePage> {
    const result = await this.db.from("site_pages").select("*").eq("id", id).maybeSingle();
    dbError(result.error);
    if (!result.data) throw new ApiError(404, "Pagina non trovata.");
    return result.data as SitePage;
  }
  async create(input: unknown) {
    const { slug, content } = createPageSchema.parse(input);
    const result = await this.db.from("site_pages").insert({ slug, draft: content, published: null, version: 1, updated_by: this.actor }).select().single();
    dbError(result.error); return result.data as SitePage;
  }
  private async save(id: string, version: number, values: Record<string, unknown>) {
    // The database increments version. The conditional UPDATE prevents lost edits,
    // including races with publication. Draft changes never replace the live copy.
    const result = await this.db.from("site_pages").update({ ...values, updated_by: this.actor }).eq("id", id).eq("version", version).select().maybeSingle();
    dbError(result.error);
    if (!result.data) throw new ApiError(409, "La pagina è stata modificata. Rileggila e usa la nuova versione.");
    return result.data as SitePage;
  }
  async update(input: unknown) {
    const { id, expected_version, changes } = updatePageSchema.parse(input);
    const page = await this.get(id);
    if (page.version !== expected_version) throw new ApiError(409, "La pagina è stata modificata. Rileggila e usa la nuova versione.");
    const draft = pageContentSchema.parse({ ...page.draft, ...changes });
    return this.save(id, expected_version, { draft });
  }
  async publication(input: unknown, publish: boolean) {
    const { id, expected_version } = pageVersionSchema.parse(input);
    const page = await this.get(id);
    if (page.version !== expected_version) throw new ApiError(409, "La pagina è stata modificata. Rileggila e usa la nuova versione.");
    return this.save(id, expected_version, { published: publish ? pageContentSchema.parse(page.draft) : null, published_at: publish ? new Date().toISOString() : null });
  }
}

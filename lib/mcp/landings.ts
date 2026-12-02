import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ApiError, dbError } from "@/lib/intranet/server";
import type { Landing } from "@/lib/intranet/types";
import { landingSchema } from "@/lib/intranet/validation";
import { publicLandingUrl } from "@/lib/site-origins";
import { mcpConfig } from "./config";

export const reservedLandingSlugs = ["veronica", "elimua", "manzone", "favicon", "api", "intranet", "lp", "media", "private-robots"];
const slug = landingSchema.shape.slug.refine((value) => !value.startsWith("favicon") && !reservedLandingSlugs.includes(value), "Questo indirizzo è riservato su app.flightpr.it.");

// Reuse exactly the fields rendered and edited by the existing landing system.
// Proposte web always use Attività: DEMO banner and noindex are built into it.
export const proposalContentSchema = landingSchema.omit({ status: true, template: true }).extend({
  slug,
  eyebrow: landingSchema.shape.eyebrow.default(""),
  description: landingSchema.shape.description.default(""),
  image_url: landingSchema.shape.image_url.default(""),
  heading_font: z.enum(["manrope", "cormorant", "montserrat", "georgia"]).default("manrope"),
  cta_label: landingSchema.shape.cta_label.default("Contattaci"),
  cta_url: landingSchema.shape.cta_url.default("#contatti"),
  accent: landingSchema.shape.accent.default("#f36a21"),
}).strict();
const editShape = proposalContentSchema.omit({ slug: true }).shape;
// Zod defaults must be removed before partial(): omitted patch fields must never
// acquire defaults that clear previously saved copy, photographs or services.
const patchShape: Record<string, z.ZodType> = Object.fromEntries(Object.entries(editShape).map(([key, field]) => [key, field instanceof z.ZodDefault ? field.unwrap() : field]));
export const proposalIdentitySchema = z.object({ id: z.uuid() }).strict();
export const proposalVersionSchema = proposalIdentitySchema.extend({ expected_updated_at: z.iso.datetime({ offset: true }).describe("updated_at restituito dall’ultima lettura della landing.") }).strict();
export const proposalUpdateSchema = proposalVersionSchema.extend({ changes: z.object(patchShape).strict().partial().refine((value) => Object.keys(value).length > 0, "Indica almeno un campo da aggiornare.") }).strict();

export class LandingStore {
  constructor(private db: SupabaseClient) {}
  async list(offset = 0, limit = 50) {
    const result = await this.db.from("landing_pages").select("id,slug,title,status,updated_at,template").eq("template", "attivita").order("created_at", { ascending: false }).order("id").range(offset, offset + limit - 1);
    dbError(result.error);
    return (result.data || []).map((landing) => ({ id: landing.id, slug: landing.slug, title: landing.title, status: landing.status, updated_at: landing.updated_at, public_url: publicLandingUrl(landing.slug), noindex: true }));
  }
  async get(id: string): Promise<Landing> {
    const result = await this.db.from("landing_pages").select("*").eq("id", id).eq("template", "attivita").maybeSingle();
    dbError(result.error);
    if (!result.data) throw new ApiError(404, "Proposta web non trovata. Questi strumenti gestiscono le landing Attività.");
    return result.data as Landing;
  }
  async create(input: unknown) {
    const content = proposalContentSchema.parse(input);
    const result = await this.db.from("landing_pages").insert({ ...content, template: "attivita", status: "draft" }).select().single();
    dbError(result.error); return result.data as Landing;
  }
  private async save(id: string, timestamp: string, values: Record<string, unknown>, draftOnly = false) {
    // updated_at is maintained by the existing database trigger, including edits
    // from the staff editor. Conditional UPDATE also catches changes after get().
    let query = this.db.from("landing_pages").update(values).eq("id", id).eq("template", "attivita").eq("updated_at", timestamp);
    if (draftOnly) query = query.eq("status", "draft");
    const result = await query.select().maybeSingle();
    dbError(result.error);
    if (!result.data) throw new ApiError(409, "La landing è stata modificata. Rileggila e usa il nuovo updated_at.");
    return result.data as Landing;
  }
  async update(input: unknown) {
    const { id, expected_updated_at, changes } = proposalUpdateSchema.parse(input);
    const landing = await this.get(id);
    if (landing.updated_at !== expected_updated_at) throw new ApiError(409, "La landing è stata modificata. Rileggila e usa il nuovo updated_at.");
    if (landing.status !== "draft") throw new ApiError(409, "Questa landing è online. Chiedi all’utente di ritirarla prima di modificarla in bozza.");
    // Validate the merged document without admitting status/template/slug or the
    // database-managed identity fields into a caller-supplied patch.
    const fields = Object.fromEntries(Object.keys(proposalContentSchema.shape).map((key) => [key, landing[key as keyof Landing]]));
    const content = proposalContentSchema.parse({ ...fields, ...changes });
    return this.save(id, expected_updated_at, { ...content, template: "attivita", status: "draft" }, true);
  }
  async publication(input: unknown, publish: boolean) {
    const { id, expected_updated_at } = proposalVersionSchema.parse(input);
    const landing = await this.get(id);
    if (landing.updated_at !== expected_updated_at) throw new ApiError(409, "La landing è stata modificata. Rileggila e usa il nuovo updated_at.");
    return this.save(id, expected_updated_at, { status: publish ? "published" : "draft" });
  }
}
export function describeLanding(landing: Landing) {
  const config = mcpConfig(); const prefix = config.issuer === "https://dash.flightpr.it" ? "" : "/intranet";
  return { ...landing, public_url: publicLandingUrl(landing.slug), preview_url: `${config.issuer}${prefix}/landings/${landing.id}`, noindex: true, in_sitemap: false };
}

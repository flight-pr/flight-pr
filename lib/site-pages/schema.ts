import { z } from "zod";
import { isCodeProposal } from "@/lib/code-proposals/registry";

// First-level paths owned by code or infrastructure cannot be claimed by the CMS.
export const reservedPageSlugs = ["api", "intranet", "lp", "t", "portfolio", "matrimoni", "contatti", "privacy", "cookie-policy", "chi-siamo", "eventi", "veronica", "elimua", "manzone", "private-robots", "media", "mcp", "login", "activate", "pages", "signin-with-chatgpt", "signout-with-chatgpt", "callback"];
export const pageSlugSchema = z.string().min(3).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine((value) => !reservedPageSlugs.includes(value) && value !== "proposal-canvas" && !isCodeProposal(value), "Questo percorso è riservato al sito esistente.");
const text = (max: number) => z.string().trim().max(max);
export const pageLinkSchema = text(2000).refine((value) => {
  // eslint-disable-next-line no-control-regex -- Block URL parsing ambiguities and unsafe schemes.
  if (/[\\\x00-\x20\x7f]/.test(value)) return false;
  if (/^\/(?!\/)/.test(value) || /^#[a-zA-Z][\w-]*$/.test(value) || /^mailto:[^@]+@[^@]+$/.test(value) || /^tel:\+?[\d-]+$/.test(value)) return true;
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
}, "Usa un percorso interno, HTTPS, mailto o tel.");
export const pageImageSchema = text(2000).refine((value) => {
  if (/^\/media\/[a-zA-Z0-9_./-]+\.(?:webp|png|jpe?g)$/.test(value) && !value.includes("..")) return true;
  try {
    const url = new URL(value);
    const assets = new URL(process.env.SITE_ASSETS_URL || "https://drive.flightpr.it");
    return url.origin === assets.origin && url.protocol === "https:" && url.pathname.startsWith("/media/") && /\.(?:webp|png|jpe?g)$/.test(url.pathname) && !url.search && !url.hash && !url.username && !url.password;
  } catch { return false; }
}, "Usa un’immagine nella cartella /media del sito o su drive.flightpr.it.");
const photo = z.object({ src: pageImageSchema, alt: text(300).min(1) }).strict();
export const pageSectionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), heading: text(200).min(1), body: text(12000).min(1) }).strict(),
  z.object({ type: z.literal("image"), ...photo.shape, caption: text(500).default("") }).strict(),
  z.object({ type: z.literal("gallery"), heading: text(200).min(1), images: z.array(photo).min(1).max(24) }).strict(),
  z.object({ type: z.literal("services"), heading: text(200).min(1), items: z.array(z.object({ title: text(160).min(1), description: text(2000).min(1) }).strict()).min(1).max(12) }).strict(),
  z.object({ type: z.literal("faq"), heading: text(200).min(1), items: z.array(z.object({ question: text(300).min(1), answer: text(3000).min(1) }).strict()).min(1).max(12) }).strict(),
  z.object({ type: z.literal("cta"), heading: text(200).min(1), body: text(2000).default(""), label: text(80).min(1), href: pageLinkSchema }).strict(),
]);
const pageContentFields = {
  title: text(160).min(1).describe("Titolo SEO; Flight P.R. viene aggiunto dal sito."),
  description: text(320).min(1).describe("Descrizione SEO della pagina."),
  eyebrow: text(160),
  heading: text(250).min(1).describe("Titolo H1 visibile."),
  intro: text(3000),
  hero_image: photo.nullable(),
  sections: z.array(pageSectionSchema).min(1).max(24),
};
export const pageContentSchema = z.object({ ...pageContentFields, eyebrow: pageContentFields.eyebrow.default("Flight P.R."), intro: pageContentFields.intro.default(""), hero_image: pageContentFields.hero_image.default(null) }).strict();
export const createPageSchema = z.object({ slug: pageSlugSchema, content: pageContentSchema }).strict();
export const pageIdentitySchema = z.object({ id: z.uuid() }).strict();
export const pageVersionSchema = pageIdentitySchema.extend({ expected_version: z.number().int().positive() }).strict();
export const updatePageSchema = pageVersionSchema.extend({ changes: z.object(pageContentFields).strict().partial().refine((value) => Object.keys(value).length > 0, "Indica almeno un campo da aggiornare.") }).strict();
export type PageContent = z.infer<typeof pageContentSchema>;
export type SitePage = { id: string; slug: string; draft: PageContent; published: PageContent | null; version: number; published_at: string | null; created_at: string; updated_at: string; updated_by: string | null };

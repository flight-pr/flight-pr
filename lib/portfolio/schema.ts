import { z } from "zod";
import type { Project } from "@/data/projects";

export const MAX_ALBUM_PHOTOS = 300;
const imagePath = z.string().max(2048).refine((value) => /^\/media\/[a-zA-Z0-9_./-]+\.webp$/.test(value) && !value.includes("..") || /^https:\/\/[^\s]+\.webp$/.test(value), "Scegli una fotografia WebP caricata sul sito.");
export const albumSchema = z.object({
  slug: z.string().min(3).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(160),
  occasion: z.string().trim().min(1).max(120),
  description: z.string().trim().max(6000).default(""),
  seo_title: z.string().trim().max(160).default(""),
  seo_description: z.string().trim().max(320).default(""),
  cover: z.union([imagePath, z.literal("")]),
  images: z.array(z.object({ src: imagePath, alt: z.string().trim().max(300) }).strict()).max(MAX_ALBUM_PHOTOS),
  status: z.enum(["draft", "published"]),
  position: z.number().int().min(0).max(100000),
}).strict().superRefine((album, ctx) => {
  if (album.slug === "50-anniversario") ctx.addIssue({ code: "custom", path: ["slug"], message: "Questo indirizzo è riservato a un reindirizzamento esistente." });
  if (album.status === "published" && (!album.cover || !album.images.length)) ctx.addIssue({ code: "custom", path: ["cover"], message: "Per pubblicare servono una copertina e almeno una fotografia." });
  if (new Set(album.images.map((photo) => photo.src)).size !== album.images.length) ctx.addIssue({ code: "custom", path: ["images"], message: "L’album contiene fotografie duplicate." });
});
export type AlbumInput = z.infer<typeof albumSchema>;
export type PortfolioAlbum = Project & { id: string; status: "draft" | "published"; position: number; updated_at: string };

export function albumSlug(title: string) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100).replace(/-$/, "");
}

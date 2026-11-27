import { z } from "zod";
import { albumSchema } from "@/lib/portfolio/schema";
import { ApiError, apiError, checkOrigin, dbError, json, requireStaff } from "@/lib/intranet/server";
import { siteMediaOrigin } from "@/lib/intranet/site-storage";
import { invalidatePortfolioCache } from "@/lib/portfolio/cache";

function checkImages(album: z.infer<typeof albumSchema>) {
  const origin = new URL(siteMediaOrigin()).origin;
  for (const src of [album.cover, ...album.images.map((image) => image.src)].filter(Boolean)) {
    if (src.startsWith("/media/")) continue;
    const url = new URL(src);
    if (url.origin !== origin || !url.pathname.startsWith("/media/") || url.search || url.hash) throw new ApiError(400, "Usa fotografie caricate sul sito.");
  }
}
function albumError(error: { code?: string; message: string } | null) {
  if (error?.code === "PGRST205" || error?.code === "42P01") throw new ApiError(503, "L’archivio portfolio non è ancora disponibile. Contatta l’amministratore.");
  dbError(error);
}
export async function GET() {
  try {
    const { db } = await requireStaff();
    const rows = [];
    for (let offset = 0; ; offset += 100) {
      const result = await db.from("portfolio_albums").select("*").order("position").order("id").range(offset, offset + 99);
      albumError(result.error); rows.push(...(result.data || []));
      if (!result.data || result.data.length < 100) return json(rows);
    }
  } catch (error) { return apiError(error); }
}
export async function POST(request: Request) {
  try {
    checkOrigin(request); const { db } = await requireStaff();
    const input = albumSchema.parse(await request.json()); checkImages(input);
    const result = await db.from("portfolio_albums").insert(input).select().single();
    albumError(result.error); invalidatePortfolioCache(); return json(result.data, 201);
  } catch (error) { return apiError(error); }
}
export async function PATCH(request: Request) {
  try {
    checkOrigin(request); const { db } = await requireStaff();
    const id = z.uuid().parse(new URL(request.url).searchParams.get("id"));
    const { updated_at, ...body } = await request.json();
    const version = z.iso.datetime({ offset: true }).parse(updated_at);
    const input = albumSchema.parse(body); checkImages(input);
    const result = await db.from("portfolio_albums").update(input).eq("id", id).eq("updated_at", version).select().maybeSingle();
    albumError(result.error);
    if (!result.data) throw new ApiError(409, "L’album è stato modificato o rimosso da un’altra sessione. Ricarica l’elenco prima di salvarlo.");
    invalidatePortfolioCache();
    return json(result.data);
  } catch (error) { return apiError(error); }
}
export async function DELETE(request: Request) {
  try {
    checkOrigin(request); const { db } = await requireStaff();
    const params = new URL(request.url).searchParams;
    const id = z.uuid().parse(params.get("id"));
    const version = z.iso.datetime({ offset: true }).parse(params.get("updated_at"));
    const result = await db.from("portfolio_albums").delete().eq("id", id).eq("updated_at", version).select("id").maybeSingle();
    albumError(result.error);
    if (!result.data) throw new ApiError(409, "L’album è stato modificato o rimosso. Ricarica l’elenco.");
    invalidatePortfolioCache();
    return json(result.data);
  } catch (error) { return apiError(error); }
}

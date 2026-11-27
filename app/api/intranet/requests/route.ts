import { z } from "zod";
import { requestStatuses } from "@/lib/contact/schema";
import { ApiError, apiError, checkOrigin, dbError, json, requireStaff } from "@/lib/intranet/server";

export async function GET(request: Request) {
  try {
    const { db } = await requireStaff();
    const page = z.coerce.number().int().min(0).max(10000).parse(new URL(request.url).searchParams.get("page") || 0);
    const { data, count, error } = await db.from("contact_requests").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(page * 50, page * 50 + 49);
    if (error) throw new ApiError(503, "Le richieste dal sito non sono al momento disponibili.");
    return json({ requests: data, total: count || 0 });
  } catch (error) { return apiError(error); }
}
export async function PATCH(request: Request) {
  try {
    checkOrigin(request); const { db } = await requireStaff();
    const id = z.uuid().parse(new URL(request.url).searchParams.get("id"));
    const input = z.object({ status: z.enum(requestStatuses) }).strict().parse(await request.json());
    const { data, error } = await db.from("contact_requests").update(input).eq("id", id).select().maybeSingle();
    dbError(error); if (!data) throw new ApiError(404, "Richiesta non trovata.");
    return json(data);
  } catch (error) { return apiError(error); }
}

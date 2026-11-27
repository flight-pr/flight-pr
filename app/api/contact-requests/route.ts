import { createHmac } from "node:crypto";
import { contactRequestSchema } from "@/lib/contact/schema";
import { adminDb, ApiError, apiError, json } from "@/lib/intranet/server";
import { SITE_ORIGIN } from "@/lib/site-origins";

export const runtime = "nodejs";
async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "Richiesta vuota.");
  let size = 0; const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > 16384) throw new ApiError(413, "La richiesta è troppo lunga.");
      chunks.push(value);
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (!origin || ![new URL(request.url).origin, SITE_ORIGIN].includes(origin)) throw new ApiError(403, "Origine della richiesta non consentita.");
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") throw new ApiError(415, "Formato della richiesta non supportato.");
    const body = await readBody(request);
    if (body && typeof body.website === "string" && body.website.trim()) return json({ received: true }, 201);
    const input = contactRequestSchema.parse(body);
    const db = adminDb();
    // Trust the platform's client-address header only on Vercel. Never store a raw IP.
    const address = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown" : "local";
    const key = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update(`contact-request:${address}`).digest("hex");
    const enterprise = input.type === "Servizi Enterprise";
    const { error } = await db.rpc("submit_contact_request", { p_key: key, p_request: {
      id: input.requestId, event_type: input.type, name: input.name, surname: input.surname, company: enterprise ? input.company : "", phone: input.phone, email: input.email,
      event_date: enterprise || input.undecided || !input.date ? null : input.date, date_undecided: enterprise || input.undecided || !input.date,
      place: enterprise ? "" : input.place, services: enterprise ? [] : [...new Set(input.services)], note: input.note,
      preferred_channel: input.channel, preferred_slot: input.slot,
    } });
    if (error?.message.includes("contact_request_rate_limit")) throw new ApiError(429, "Avete già inviato diverse richieste. Riprovate più tardi oppure contattateci per telefono.");
    if (error) throw new ApiError(503, "Non riusciamo a ricevere la richiesta in questo momento. I dati sono ancora qui: riprovate tra poco oppure contattateci direttamente.");
    return json({ received: true }, 201);
  } catch (error) { return apiError(error); }
}

import { z } from "zod";

export const requestStatuses = ["Nuova", "In lavorazione", "Gestita", "Archiviata"] as const;
export const eventTypes = ["Matrimonio", "Diciottesimo", "Compleanno", "Anniversario", "Evento", "Conferenza", "Servizi Enterprise", "Altro"] as const;
export const contactChannels = ["Messaggio", "Telefonata", "Indifferente"] as const;
export const contactSlots = ["Indifferente", "Mattina · 9–12", "Pausa pranzo · 12–14", "Pomeriggio · 14–18", "Sera · 18–20"] as const;
const text = (max: number) => z.string().trim().max(max);
const date = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => { const parsed = new Date(`${value}T00:00:00Z`); return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value; }, "Data non valida.")]);
export const contactRequestSchema = z.object({
  requestId: z.uuid(), type: z.enum(eventTypes), company: text(160), date, undecided: z.boolean(), place: text(120),
  services: z.array(z.enum(["Fotografia", "Video", "Drone"])).max(3), note: text(2000),
  name: text(80).min(1), surname: text(80).min(1),
  phone: text(50).regex(/^[+()\d .-]+$/).refine((value) => { const length = value.replace(/\D/g, "").length; return length >= 6 && length <= 20; }, "Numero di telefono non valido."),
  email: z.union([z.email().max(254), z.literal("")]), channel: z.enum(contactChannels), slot: z.enum(contactSlots),
  privacyAccepted: z.literal(true, { error: "Confermate di aver letto l’informativa privacy." }), website: text(200).default(""),
}).strict().superRefine((input, ctx) => {
  if (input.type === "Servizi Enterprise") {
    if (!input.company) ctx.addIssue({ code: "custom", path: ["company"], message: "Indicate l’azienda." });
    if (input.note.length < 10) ctx.addIssue({ code: "custom", path: ["note"], message: "Descrivete il progetto in almeno 10 caratteri." });
  }
});
export type ContactRequest = {
  id: string; event_type: typeof eventTypes[number]; name: string; surname: string; company: string; phone: string; email: string;
  event_date: string | null; date_undecided: boolean; place: string; services: string[]; note: string;
  preferred_channel: string; preferred_slot: string; status: typeof requestStatuses[number]; privacy_accepted_at: string; created_at: string; updated_at: string;
};

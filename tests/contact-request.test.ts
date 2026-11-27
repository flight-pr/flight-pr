import assert from "node:assert/strict";
import test from "node:test";
import { contactRequestSchema } from "../lib/contact/schema";
const input = { requestId: crypto.randomUUID(), type: "Matrimonio", name: "Giulia", surname: "Rossi", phone: "+39 1234567890", email: "", company: "", date: "", undecided: true, place: "Roma", services: ["Fotografia"], note: "", channel: "Messaggio", slot: "Indifferente", privacyAccepted: true, website: "" };
test("contact requests accept the event and enterprise flows and preserve all response fields", () => {
  assert.ok(contactRequestSchema.safeParse(input).success);
  assert.ok(contactRequestSchema.safeParse({ ...input, type: "Servizi Enterprise", company: "Studio", note: "Un progetto aziendale di fotografia" }).success);
  assert.ok(contactRequestSchema.safeParse({ ...input, date: "2027-03-01", undecided: false }).success);
});
test("contact requests reject forged fields, missing privacy acknowledgment and invalid data", () => {
  for (const change of [{ requestId: "invalid" }, { name: " " }, { surname: "" }, { privacyAccepted: false }, { phone: "abc123456" }, { email: "invalid" }, { date: "2027-02-30" }, { services: ["Injected"] }, { type: "Unknown" }, { status: "Gestita" }, { channel: "Injected" }, { slot: "Injected" }, { note: "a".repeat(2001) }, { type: "Servizi Enterprise", company: "", note: "short" }]) assert.equal(contactRequestSchema.safeParse({ ...input, ...change }).success, false, JSON.stringify(change).slice(0,100));
});

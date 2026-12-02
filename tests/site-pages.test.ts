import assert from "node:assert/strict";
import test from "node:test";
import { createPageSchema, pageLinkSchema, pageImageSchema, pageSlugSchema, updatePageSchema } from "../lib/site-pages/schema";
import { safeLoginReturnTo } from "../lib/intranet/login-return";
import { pkceChallenge, readConsent, sameSecret, signConsent, tokenHash } from "../lib/mcp/crypto";
import { parseScopes } from "../lib/mcp/config";

const content = { title: "Eventi aziendali", description: "Raccontiamo il tuo evento.", heading: "Un evento da ricordare.", sections: [{ type: "text", heading: "La nostra visione", body: "Foto e video per la tua impresa." }] };
test("CMS validates structured sections and protects existing routes and immutable fields", () => {
  assert.equal(createPageSchema.parse({ slug: "eventi-aziendali", content }).content.hero_image, null);
  for (const slug of ["api", "portfolio", "matrimoni", "veronica", "intranet", "chi-siamo", "../evento", "a/b", "_next", "sitemap.xml"]) assert.equal(pageSlugSchema.safeParse(slug).success, false, slug);
  for (const input of [{ slug: "portfolio" }, { published: content }, { version: 5 }, { updated_by: crypto.randomUUID() }]) assert.equal(updatePageSchema.safeParse({ id: crypto.randomUUID(), expected_version: 1, changes: input }).success, false);
  assert.equal(updatePageSchema.safeParse({ id: crypto.randomUUID(), expected_version: 1, changes: {} }).success, false);
  assert.deepEqual(updatePageSchema.parse({ id: crypto.randomUUID(), expected_version: 1, changes: { heading: "Nuovo titolo" } }).changes, { heading: "Nuovo titolo" });
});
test("CMS rejects script URLs and images outside the existing media library", () => {
  for (const href of ["javascript:alert(1)", "data:text/html,test", "//evil.test", "/\\evil.test", "https://user:pass@evil.test", "https://example.test/\nscript"]) assert.equal(pageLinkSchema.safeParse(href).success, false, href);
  for (const href of ["/contatti", "#servizi", "mailto:info@flightpr.it", "tel:+393713991692", "https://flightpr.it/portfolio"]) assert.equal(pageLinkSchema.safeParse(href).success, true, href);
  for (const src of ["https://evil.test/image.jpg", "/media/../private.png", "/media/image.svg", "http://127.0.0.1/image.jpg"]) assert.equal(pageImageSchema.safeParse(src).success, false, src);
  assert.equal(pageImageSchema.safeParse("/media/home/about.webp").success, true);
  assert.equal(pageImageSchema.safeParse("https://drive.flightpr.it/media/home/about.webp").success, true);
});
test("OAuth uses verified PKCE, signed expiring consent data and limited scopes", () => {
  assert.equal(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  assert.equal(tokenHash("secret").length, 64);
  const token = signConsent({ nonce: "test", exp: 123 }, "a-secret");
  assert.deepEqual(readConsent(token, "a-secret"), { nonce: "test", exp: 123 });
  assert.throws(() => readConsent(`${token}a`, "a-secret"));
  assert.throws(() => readConsent(token, "another-secret"));
  assert.equal(sameSecret("test", "test!"), false);
  assert.deepEqual(parseScopes("pages:read pages:write pages:read"), ["pages:read", "pages:write"]);
  assert.deepEqual(parseScopes("landings:read landings:write"), ["landings:read", "landings:write"]);
  assert.throws(() => parseScopes("pages:read landings:write"));
  assert.throws(() => parseScopes("landings:read pages:publish"));
  for (const scope of ["", "admin", "pages:publish", "pages:read users:write"]) assert.throws(() => parseScopes(scope));
});
test("OAuth login returns only to the local consent endpoint", () => {
  const safe = "/api/mcp/oauth/authorize?client_id=test&state=abc";
  assert.equal(safeLoginReturnTo(safe), safe);
  for (const url of ["https://evil.test", "//evil.test", "/api/mcp/oauth/authorize/../../evil", "/api/mcp/oauth/authorize?test#hash", "/intranet/team"]) assert.equal(safeLoginReturnTo(url), "/intranet");
});

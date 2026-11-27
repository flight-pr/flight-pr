import assert from "node:assert/strict";
import test from "node:test";
import { domainRoute } from "../lib/domain-routing";
import { internalStaffPath, publicLandingUrl, publicTransferUrl, staffActivationUrl } from "../lib/site-origins";
test("production surfaces route to the existing protected pages", () => {
  assert.deepEqual(domainRoute("dash.flightpr.it", "/crm"), { kind: "rewrite", path: "/intranet/crm" });
  assert.deepEqual(domainRoute("dash.flightpr.it", "/"), { kind: "rewrite", path: "/intranet" });
  assert.deepEqual(domainRoute("app.flightpr.it", "/villa-aurora"), { kind: "rewrite", path: "/lp/villa-aurora" });
  assert.deepEqual(domainRoute("transfer.flightpr.it", `/${"a".repeat(43)}`), { kind: "rewrite", path: `/t/${"a".repeat(43)}` });
  assert.deepEqual(domainRoute("flightpr.net", "/portfolio"), { kind: "redirect", origin: "https://flightpr.it", path: "/portfolio" });
  assert.equal(domainRoute("flightpr.it", "/intranet/crm").kind, "redirect");
  assert.equal(domainRoute("app.flightpr.it", "/api/intranet/overview").kind, "deny");
  assert.equal(domainRoute("transfer.flightpr.it", "/intranet").kind, "deny");
  assert.equal(domainRoute("flightpr.it", "/api/intranet/overview").kind, "deny");
  assert.equal(domainRoute("localhost", "/intranet/crm").kind, "next");
});
test("sharing URLs use public subdomains and preserve local previews", () => {
  assert.equal(publicLandingUrl("villa-aurora"), "https://app.flightpr.it/villa-aurora");
  assert.equal(publicTransferUrl("token", "https://dash.flightpr.it"), "https://transfer.flightpr.it/token");
  assert.equal(publicLandingUrl("villa", "http://localhost:3000"), "http://localhost:3000/lp/villa");
  assert.equal(publicTransferUrl("token", "https://flight-preview.vercel.app"), "https://flight-preview.vercel.app/t/token");
  assert.equal(staffActivationUrl("https://dash.flightpr.it"), "https://dash.flightpr.it/activate");
  assert.equal(internalStaffPath("/quote-settings"), "/intranet/quote-settings");
});

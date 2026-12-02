import assert from "node:assert/strict";
import { before, test } from "node:test";
import { createHash, randomBytes } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { request as httpRequest } from "node:http";
import { TEST_PASSWORD, STAFF_ID } from "./support/supabase-mock.mjs";

const base = process.env.INTRANET_TEST_URL;
const mock = process.env.INTRANET_MOCK_URL;
if (base && !["localhost", "127.0.0.1"].includes(new URL(base).hostname)) throw new Error("MCP tests require a disposable loopback server.");
const integration = (name, fn) => test(name, { skip: !base }, fn);
const callback = "https://chatgpt.com/connector_platform_oauth_redirect";
const resource = `${base}/api/mcp`;
let staffCookie;
let app;
let tokens;
let sdk;
let page;
let proposalSdk;
let proposal;
const proposalInput = { title: "Proposta web officina", slug: "proposta-officina-mcp", heading: "Officina di prova", description: "La prima presentazione della proposta.", image_url: "https://drive.flightpr.it/media/home/about-new.webp", cta_label: "Parliamo del progetto", cta_url: "#contatti", accent: "#112233", offerings: [{ title: "Servizio dimostrativo", description: "Informazioni fittizie di test." }] };
const content = { title: "Eventi aziendali Roma", description: "Raccontiamo il tuo evento con foto e video.", heading: "Un evento da ricordare.", intro: "Una storia condivisa.", sections: [{ type: "text", heading: "Il nostro approccio", body: "Foto e video per la tua impresa.\n<script>alert('unsafe')</script>" }, { type: "cta", heading: "Parliamone", label: "Contattaci", href: "/contatti" }] };
async function postForm(path, values, headers = {}) { return fetch(`${base}${path}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", ...headers }, body: new URLSearchParams(values), redirect: "manual" }); }
async function mockPatch(table, id, body) {
  const response = await fetch(`${mock}/rest/v1/${table}?id=eq.${id}`, { method: "PATCH", headers: { Authorization: "Bearer mock-service-key", "Content-Type": "application/json" }, body: JSON.stringify(body) }); assert.equal(response.status, 200);
}
before(async () => {
  if (!base) return;
  const jar = new Map();
  const auth = createServerClient(mock, "mock-publishable-key", { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (items) => items.forEach(({ name, value }) => jar.set(name, value)) } });
  const { error } = await auth.auth.signInWithPassword({ email: "staff@example.test", password: TEST_PASSWORD }); assert.ifError(error);
  staffCookie = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
});
async function register() {
  const response = await fetch(`${base}/api/mcp/oauth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_name: "ChatGPT fixture", redirect_uris: [callback], token_endpoint_auth_method: "none" }) });
  assert.equal(response.status, 201); return response.json();
}
async function authorize(scope = "pages:read pages:write pages:publish", client = app) {
  const verifier = randomBytes(32).toString("base64url");
  const query = new URLSearchParams({ client_id: client.client_id, redirect_uri: callback, response_type: "code", state: "fixture-state", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"), scope, resource });
  const response = await fetch(`${base}/api/mcp/oauth/authorize?${query}`, { headers: { Cookie: staffCookie } });
  assert.equal(response.status, 200, await response.clone().text());
  const nonce = (await response.text()).match(/name="nonce" value="([^"]+)"/)?.[1]; assert.ok(nonce);
  const cookie = response.headers.get("set-cookie").split(";")[0];
  return { verifier, query, nonce, cookie, client };
}
async function approve(flow, decision = "allow", headers = {}) {
  return postForm("/api/mcp/oauth/authorize", { nonce: flow.nonce, decision }, { Cookie: `${staffCookie}; ${flow.cookie}`, Origin: base, ...headers });
}
async function connect(access) {
  const client = new Client({ name: "flight-pr-integration", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(resource), { requestInit: { headers: { Authorization: `Bearer ${access}` } } }));
  return client;
}
function hosted(host, path) {
  return new Promise((resolve, reject) => {
    const request = httpRequest(`${base}${path}`, { headers: { Host: host } }, (response) => {
      const chunks = []; response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => resolve(new Response(Buffer.concat(chunks), { status: response.statusCode, headers: response.headers })));
    }); request.on("error", reject); request.end();
  });
}
async function proposalConnection(scopes) {
  const flow = await authorize(scopes); const approved = await approve(flow);
  const code = new URL(approved.headers.get("location")).searchParams.get("code");
  const response = await postForm("/api/mcp/oauth/token", { grant_type: "authorization_code", client_id: app.client_id, code, code_verifier: flow.verifier, redirect_uri: callback, resource });
  assert.equal(response.status, 200); return connect((await response.json()).access_token);
}

integration("MCP publishes discoverable OAuth metadata and refuses anonymous or cross-origin requests", async () => {
  const response = await fetch(resource, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  assert.equal(response.status, 401); assert.match(response.headers.get("www-authenticate"), /oauth-protected-resource\/api\/mcp/);
  const metadata = await (await fetch(`${base}/.well-known/oauth-protected-resource/api/mcp`)).json();
  assert.equal(metadata.resource, resource); assert.deepEqual(metadata.authorization_servers, [base]);
  const discovery = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  assert.deepEqual(discovery.code_challenge_methods_supported, ["S256"]); assert.equal(discovery.authorization_response_iss_parameter_supported, true);
  const hostile = await fetch(resource, { method: "POST", headers: { Origin: "https://evil.test" } }); assert.equal(hostile.status, 403);
  const bad = await fetch(`${base}/api/mcp/oauth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ redirect_uris: ["https://evil.test/callback"] }) });
  assert.equal(bad.status, 400); assert.equal((await bad.json()).error, "invalid_redirect_uri");
});
integration("OAuth requires staff login, valid callbacks, explicit consent and CSRF protection", async () => {
  app = await register();
  const flow = await authorize();
  const login = await fetch(`${base}/api/mcp/oauth/authorize?${flow.query}`, { redirect: "manual" });
  assert.equal(login.status, 303); assert.match(login.headers.get("location"), /intranet\/login\?returnTo=/);
  for (const [field, value] of [["redirect_uri", "https://evil.test"], ["resource", "https://evil.test/mcp"], ["scope", "pages:read staff:write"], ["code_challenge_method", "plain"]]) {
    const invalid = new URLSearchParams(flow.query); invalid.set(field, value);
    assert.equal((await fetch(`${base}/api/mcp/oauth/authorize?${invalid}`, { headers: { Cookie: staffCookie } })).status, 400, field);
  }
  assert.equal((await approve(flow, "allow", { Origin: "https://evil.test" })).status, 403);
  assert.equal((await approve(flow, "allow", { Cookie: staffCookie })).status, 403);
  const tampered = `${flow.cookie}x`;
  assert.equal((await approve(flow, "allow", { Cookie: `${staffCookie}; ${tampered}` })).status, 403);
  const denied = await approve(flow, "deny"); const target = new URL(denied.headers.get("location"));
  assert.equal(target.searchParams.get("error"), "access_denied"); assert.equal(target.searchParams.get("iss"), base); assert.equal(target.searchParams.get("state"), "fixture-state");
});
integration("OAuth consent preserves browser form origins and rejects null, absent and foreign origins", async () => {
  const flow = await authorize();
  const response = await fetch(`${base}/api/mcp/oauth/authorize?${flow.query}`, { headers: { Cookie: staffCookie } });
  assert.equal(response.status, 200);
  // Node's fetch does not calculate browser navigation Origin headers. Check the
  // document policy explicitly so a no-referrer regression cannot pass via our
  // helper's manually supplied Origin. The form must stay on the issuer host.
  assert.equal(response.headers.get("referrer-policy"), "strict-origin");
  const html = await response.text();
  assert.ok(html.includes('name="referrer" content="strict-origin"'));
  assert.ok(html.includes('method="post" action="/api/mcp/oauth/authorize"'));
  assert.ok(!html.includes('name="referrer" content="no-referrer"'));
  const nonce = html.match(/name="nonce" value="([^"]+)"/)?.[1]; assert.ok(nonce);
  const cookie = response.headers.get("set-cookie").split(";")[0];
  const current = { ...flow, nonce, cookie };
  for (const origin of ["null", "", "https://evil.test"]) {
    const failure = await approve(current, "allow", { Origin: origin });
    assert.equal(failure.status, 403);
    assert.equal((await failure.json()).error, "access_denied");
  }
  const missing = await postForm("/api/mcp/oauth/authorize", { nonce, decision: "allow" }, { Cookie: `${staffCookie}; ${cookie}` });
  assert.equal(missing.status, 403);
  const success = await approve(current); assert.equal(success.status, 303);
  assert.ok(new URL(success.headers.get("location")).searchParams.get("code"));
});
integration("consent CSP permits the validated OAuth redirect and successful submission consumes its cookie", async () => {
  const flow = await authorize();
  const response = await fetch(`${base}/api/mcp/oauth/authorize?${flow.query}`, { headers: { Cookie: staffCookie } });
  assert.equal(response.status, 200);
  const html = await response.text();
  // The document-level policy also works when Next/Vercel applies global CSP
  // headers. A self-only form-action would block Chrome's external 303 redirect
  // after the server had already cleared the consent cookie.
  assert.ok(html.includes('http-equiv="Content-Security-Policy"'));
  assert.ok(html.includes("form-action &#39;self&#39; https://chatgpt.com;"));
  assert.ok(!html.includes("form-action &#39;self&#39;;"));
  const policy = response.headers.get("content-security-policy") || "";
  const headerFormAction = /(?:^|;)\s*form-action\s+([^;]+)/.exec(policy)?.[1];
  if (headerFormAction) assert.equal(headerFormAction, "'self' https://chatgpt.com");
  const nonce = html.match(/name="nonce" value="([^"]+)"/)?.[1]; assert.ok(nonce);
  const cookie = response.headers.get("set-cookie").split(";")[0];
  const current = { ...flow, nonce, cookie };
  const approved = await approve(current); assert.equal(approved.status, 303);
  const target = new URL(approved.headers.get("location")); assert.equal(target.origin, new URL(callback).origin); assert.ok(target.searchParams.get("code"));
  assert.match(approved.headers.get("set-cookie"), /Max-Age=0/);
  const repeated = await approve(current, "allow", { Cookie: staffCookie });
  assert.equal(repeated.status, 403);
});
integration("ChatGPT ui_locales is ignored while OAuth security fields remain mandatory", async () => {
  const flow = await authorize();
  const query = new URLSearchParams(flow.query); query.set("ui_locales", "it-IT"); query.set("prompt", "consent");
  const response = await fetch(`${base}/api/mcp/oauth/authorize?${query}`, { headers: { Cookie: staffCookie } });
  assert.equal(response.status, 200); const html = await response.text();
  const nonce = html.match(/name="nonce" value="([^"]+)"/)?.[1]; assert.ok(nonce);
  const cookie = response.headers.get("set-cookie").split(";")[0];
  const approved = await approve({ ...flow, nonce, cookie }); assert.equal(approved.status, 303);
  const code = new URL(approved.headers.get("location")).searchParams.get("code"); assert.ok(code);
  const token = await postForm("/api/mcp/oauth/token", { grant_type: "authorization_code", client_id: app.client_id, code, code_verifier: flow.verifier, redirect_uri: callback, resource }); assert.equal(token.status, 200);
  for (const field of ["code_challenge", "code_challenge_method", "resource"]) {
    const invalid = new URLSearchParams(query); invalid.delete(field);
    const failure = await fetch(`${base}/api/mcp/oauth/authorize?${invalid}`, { headers: { Cookie: staffCookie } });
    assert.equal(failure.status, 400); assert.ok((await failure.json()).error_description.includes(field));
  }
  const duplicate = new URLSearchParams(query); duplicate.append("resource", "https://evil.test");
  assert.equal((await fetch(`${base}/api/mcp/oauth/authorize?${duplicate}`, { headers: { Cookie: staffCookie } })).status, 400);
  const plain = new URLSearchParams(query); plain.set("code_challenge_method", "plain");
  assert.equal((await fetch(`${base}/api/mcp/oauth/authorize?${plain}`, { headers: { Cookie: staffCookie } })).status, 400);
  const login = await fetch(`${base}/api/mcp/oauth/authorize?${query}`, { redirect: "manual" });
  assert.equal(login.status, 303); assert.match(login.headers.get("location"), /login\?returnTo=/);
});
integration("OAuth binds single-use codes to PKCE, client and resource", async () => {
  const flow = await authorize();
  const response = await approve(flow); assert.equal(response.status, 303);
  const code = new URL(response.headers.get("location")).searchParams.get("code"); assert.ok(code);
  const params = { grant_type: "authorization_code", client_id: app.client_id, code, code_verifier: flow.verifier, redirect_uri: callback, resource };
  const wrongProof = await postForm("/api/mcp/oauth/token", { ...params, code_verifier: randomBytes(32).toString("base64url") }); assert.equal(wrongProof.status, 400);
  const wrongResource = await postForm("/api/mcp/oauth/token", { ...params, resource: "https://evil.test" }); assert.equal(wrongResource.status, 400);
  const exchange = await postForm("/api/mcp/oauth/token", params); assert.equal(exchange.status, 200); tokens = await exchange.json();
  assert.equal(tokens.expires_in, 3600); assert.ok(tokens.refresh_token);
  assert.equal((await postForm("/api/mcp/oauth/token", params)).status, 400);
  const get = await fetch(resource, { headers: { Authorization: `Bearer ${tokens.access_token}` } }); assert.equal(get.status, 405);
  sdk = await connect(tokens.access_token);
  const { tools } = await sdk.listTools(); assert.equal(tools.length, 24);
  const proposalPublish = tools.find(tool => tool.name === "flight_publish_proposal"); assert.deepEqual(proposalPublish._meta.securitySchemes[0].scopes, ["proposals:read", "proposals:publish"]);
  const denied = await sdk.callTool({ name: "flight_publish_proposal", arguments: { id: crypto.randomUUID(), commit: "a".repeat(40) } }); assert.equal(denied.isError, true); assert.match(denied._meta["mcp/www_authenticate"][0], /proposals:publish/);
  const publish = tools.find((tool) => tool.name === "flight_publish_page"); assert.equal(publish.annotations.readOnlyHint, false); assert.equal(publish.annotations.destructiveHint, true);
  const structure = await sdk.callTool({ name: "flight_describe_pages", arguments: {} }); assert.ok(structure.structuredContent.content_schema);
});
integration("MCP creates private drafts, validates inputs and detects edit conflicts", async () => {
  const reserved = await sdk.callTool({ name: "flight_create_page", arguments: { slug: "portfolio", content } }); assert.equal(reserved.isError, true);
  const unsafe = await sdk.callTool({ name: "flight_create_page", arguments: { slug: "unsafe", content: { ...content, sections: [{ type: "cta", heading: "test", label: "test", href: "javascript:alert(1)" }] } } }); assert.equal(unsafe.isError, true);
  const created = await sdk.callTool({ name: "flight_create_page", arguments: { slug: "eventi-aziendali-mcp", content } });
  assert.ok(!created.isError, JSON.stringify(created)); page = created.structuredContent.page;
  assert.equal(page.status, "draft"); assert.equal(page.version, 1); assert.ok(page.preview_url.includes(`/pages/${page.id}`));
  assert.equal((await fetch(`${base}/${page.slug}`)).status, 404);
  assert.ok(!(await (await fetch(`${base}/sitemap.xml`)).text()).includes(`/${page.slug}`));
  const preview = await fetch(`${base}/intranet/pages/${page.id}`, { headers: { Cookie: staffCookie } }); assert.equal(preview.status, 200);
  const html = await preview.text(); assert.ok(html.includes("Un evento da ricordare.")); assert.ok(html.includes("&lt;script&gt;")); assert.ok(!html.includes("<script>alert('unsafe')</script>"));
  const duplicate = await sdk.callTool({ name: "flight_create_page", arguments: { slug: page.slug, content } }); assert.equal(duplicate.isError, true);
  const listed = await sdk.callTool({ name: "flight_list_pages", arguments: { limit: 1 } }); assert.equal(listed.structuredContent.pages[0].id, page.id);
  const updated = await sdk.callTool({ name: "flight_update_page", arguments: { id: page.id, expected_version: page.version, changes: { intro: "Nuova introduzione" } } });
  assert.ok(!updated.isError, JSON.stringify(updated)); page = updated.structuredContent.page; assert.equal(page.version, 2);
  const conflict = await sdk.callTool({ name: "flight_update_page", arguments: { id: page.id, expected_version: 1, changes: { heading: "Non deve salvare" } } }); assert.equal(conflict.isError, true); assert.equal(conflict.structuredContent.status, 409);
});
integration("Publication exposes only its snapshot; later drafts stay private and withdrawal removes the URL", async () => {
  const published = await sdk.callTool({ name: "flight_publish_page", arguments: { id: page.id, expected_version: page.version } }); assert.ok(!published.isError, JSON.stringify(published)); page = published.structuredContent.page;
  assert.equal(page.status, "published");
  const response = await fetch(`${base}/${page.slug}`); assert.equal(response.status, 200);
  const html = await response.text(); assert.ok(html.includes("Un evento da ricordare.")); assert.ok(html.includes(`https://flightpr.it/${page.slug}`)); assert.ok(html.includes("Il nostro approccio"));
  assert.ok((await (await fetch(`${base}/sitemap.xml`)).text()).includes(`/${page.slug}`));
  const draft = await sdk.callTool({ name: "flight_update_page", arguments: { id: page.id, expected_version: page.version, changes: { heading: "Bozza segreta da verificare" } } }); page = draft.structuredContent.page;
  assert.ok(!(await (await fetch(`${base}/${page.slug}`)).text()).includes("Bozza segreta da verificare"));
  const view = await (await fetch(`${mock}/rest/v1/published_site_pages?slug=eq.${page.slug}`)).json(); assert.equal(view[0].draft, undefined); assert.equal(view[0].published.heading, "Un evento da ricordare.");
  const withdrawn = await sdk.callTool({ name: "flight_unpublish_page", arguments: { id: page.id, expected_version: page.version } }); assert.ok(!withdrawn.isError); page = withdrawn.structuredContent.page;
  assert.equal((await fetch(`${base}/${page.slug}`)).status, 404); assert.ok(!(await (await fetch(`${base}/sitemap.xml`)).text()).includes(`/${page.slug}`));
  const fetched = await sdk.callTool({ name: "flight_get_page", arguments: { id: page.id } }); assert.equal(fetched.structuredContent.page.draft.heading, "Bozza segreta da verificare");
});
integration("OAuth enforces scopes, rotates refresh tokens and rejects suspended, expired and revoked sessions", async () => {
  const flow = await authorize("pages:read");
  const approved = await approve(flow); const code = new URL(approved.headers.get("location")).searchParams.get("code");
  const issued = await postForm("/api/mcp/oauth/token", { grant_type: "authorization_code", client_id: app.client_id, code, code_verifier: flow.verifier, redirect_uri: callback, resource }); const readOnly = await issued.json();
  const reader = await connect(readOnly.access_token);
  const denied = await reader.callTool({ name: "flight_create_page", arguments: { slug: "forbidden-page", content } }); assert.equal(denied.isError, true); assert.ok(denied._meta["mcp/www_authenticate"]);
  await reader.close();
  const renewParams = { grant_type: "refresh_token", refresh_token: tokens.refresh_token, client_id: app.client_id, resource };
  const renewal = await postForm("/api/mcp/oauth/token", renewParams); assert.equal(renewal.status, 200); const fresh = await renewal.json();
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${fresh.access_token}` } })).status, 405);
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${tokens.access_token}` } })).status, 401);
  await mockPatch("staff_profiles", STAFF_ID, { active: false });
  try { assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${fresh.access_token}` } })).status, 401); }
  finally { await mockPatch("staff_profiles", STAFF_ID, { active: true }); }
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${fresh.access_token}` } })).status, 405);
  const revoke = await postForm("/api/mcp/oauth/revoke", { token: fresh.access_token, client_id: app.client_id }); assert.equal(revoke.status, 200);
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${fresh.access_token}` } })).status, 401);
  const readRefresh = { grant_type: "refresh_token", refresh_token: readOnly.refresh_token, client_id: app.client_id, resource };
  const rotated = await (await postForm("/api/mcp/oauth/token", readRefresh)).json();
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${rotated.access_token}` } })).status, 405);
  assert.equal((await postForm("/api/mcp/oauth/token", readRefresh)).status, 400);
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${rotated.access_token}` } })).status, 401);
  const expiresFlow = await authorize("pages:read");
  const expiresApproved = await approve(expiresFlow); const expiresCode = new URL(expiresApproved.headers.get("location")).searchParams.get("code");
  const expiresTokens = await (await postForm("/api/mcp/oauth/token", { grant_type: "authorization_code", client_id: app.client_id, code: expiresCode, code_verifier: expiresFlow.verifier, redirect_uri: callback, resource })).json();
  const expiredHash = createHash("sha256").update(expiresTokens.access_token).digest("hex");
  await fetch(`${mock}/rest/v1/mcp_oauth_tokens?access_hash=eq.${expiredHash}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer mock-service-key" }, body: JSON.stringify({ expires_at: "2000-01-01T00:00:00Z" }) });
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${expiresTokens.access_token}` } })).status, 401);
  assert.equal((await fetch(resource, { headers: { Authorization: `Bearer ${readOnly.access_token}` } })).status, 401);
  await sdk.close();
});

integration("landing-only OAuth creates and rereads private proposals in the existing landing archive", async () => {
  proposalSdk = await proposalConnection("landings:read landings:write");
  const structure = await proposalSdk.callTool({ name: "flight_describe_landings", arguments: {} });
  assert.equal(structure.structuredContent.public_origin, "https://app.flightpr.it"); assert.equal(structure.structuredContent.noindex, true);
  const wrongSystem = await proposalSdk.callTool({ name: "flight_create_page", arguments: { slug: "wrong-system", content } }); assert.equal(wrongSystem.isError, true);
  const reserved = await proposalSdk.callTool({ name: "flight_create_landing", arguments: { ...proposalInput, slug: "veronica" } }); assert.equal(reserved.isError, true);
  for (const extra of [{ template: "location" }, { status: "published" }, { image_url: "javascript:alert(1)" }]) assert.equal((await proposalSdk.callTool({ name: "flight_create_landing", arguments: { ...proposalInput, ...extra } })).isError, true);
  const created = await proposalSdk.callTool({ name: "flight_create_landing", arguments: proposalInput });
  assert.ok(!created.isError, JSON.stringify(created)); proposal = created.structuredContent.landing;
  assert.equal(proposal.template, "attivita"); assert.equal(proposal.status, "draft"); assert.equal(proposal.public_url, `https://app.flightpr.it/${proposal.slug}`); assert.equal(proposal.in_sitemap, false);
  const fetched = await proposalSdk.callTool({ name: "flight_get_landing", arguments: { id: proposal.id } }); assert.equal(fetched.structuredContent.landing.description, proposalInput.description);
  const list = await proposalSdk.callTool({ name: "flight_list_landings", arguments: {} }); assert.ok(list.structuredContent.landings.some((landing) => landing.id === proposal.id));
  const staffList = await (await fetch(`${base}/api/intranet/landings`, { headers: { Cookie: staffCookie } })).json(); assert.ok(staffList.some((landing) => landing.id === proposal.id));
  assert.equal((await hosted("app.flightpr.it", `/${proposal.slug}`)).status, 404);
  assert.equal((await hosted("flightpr.it", `/${proposal.slug}`)).status, 404);
  const preview = await fetch(`${base}/intranet/landings/${proposal.id}`, { headers: { Cookie: staffCookie } }); assert.equal(preview.status, 200); const html = await preview.text(); assert.ok(html.includes(proposal.heading)); assert.match(html, /name="robots" content="noindex, nofollow"/);
  const anonymousPreview = await fetch(`${base}/intranet/landings/${proposal.id}`, { redirect: "manual" }); assert.ok(anonymousPreview.status >= 300 && anonymousPreview.status < 400); assert.match(anonymousPreview.headers.get("location"), /login/);
  const forbidden = await proposalSdk.callTool({ name: "flight_publish_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at } }); assert.equal(forbidden.isError, true); assert.match(forbidden._meta["mcp/www_authenticate"][0], /landings:publish/);
  const unknown = await proposalSdk.callTool({ name: "flight_update_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at, changes: { status: "published" } } }); assert.equal(unknown.isError, true);
  const originalTimestamp = proposal.updated_at;
  const edit = await proposalSdk.callTool({ name: "flight_update_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at, changes: { description: "Presentazione aggiornata prima della pubblicazione." } } }); assert.ok(!edit.isError, JSON.stringify(edit)); proposal = edit.structuredContent.landing;
  assert.equal(proposal.cta_label, proposalInput.cta_label); assert.equal(proposal.image_url, proposalInput.image_url); assert.equal(proposal.accent, proposalInput.accent); assert.deepEqual(proposal.offerings, proposalInput.offerings);
  const stale = await proposalSdk.callTool({ name: "flight_update_landing", arguments: { id: proposal.id, expected_updated_at: originalTimestamp, changes: { description: "Modifica superata" } } }); assert.equal(stale.structuredContent.status, 409);
  await proposalSdk.close();
});

integration("proposals publish exclusively on the landing host with noindex and no sitemap entry", async () => {
  proposalSdk = await proposalConnection("landings:read landings:write landings:publish");
  const published = await proposalSdk.callTool({ name: "flight_publish_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at } }); assert.ok(!published.isError, JSON.stringify(published)); proposal = published.structuredContent.landing;
  const response = await hosted("app.flightpr.it", `/${proposal.slug}`); assert.equal(response.status, 200);
  const html = await response.text(); assert.ok(html.includes(proposal.description)); assert.match(html, /name="robots" content="noindex, nofollow"/); assert.ok(html.includes(`href="https://app.flightpr.it/${proposal.slug}"`)); assert.ok(html.includes("DEMO"));
  assert.equal((await hosted("flightpr.it", `/${proposal.slug}`)).status, 404);
  const legacy = await hosted("flightpr.it", `/lp/${proposal.slug}`); assert.equal(legacy.status, 308); assert.equal(legacy.headers.get("location"), proposal.public_url);
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text(); assert.ok(!sitemap.includes(proposal.slug)); assert.ok(!sitemap.includes("https://app.flightpr.it/"));
  const blocked = await proposalSdk.callTool({ name: "flight_update_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at, changes: { description: "Non pubblicare questa modifica" } } }); assert.equal(blocked.structuredContent.status, 409);
  assert.ok((await (await hosted("app.flightpr.it", `/${proposal.slug}`)).text()).includes(proposal.description));
});

integration("proposal withdrawal, staff-editor conflicts and template isolation preserve the existing workflow", async () => {
  const withdrawn = await proposalSdk.callTool({ name: "flight_unpublish_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at } }); assert.ok(!withdrawn.isError); proposal = withdrawn.structuredContent.landing;
  assert.equal(proposal.status, "draft"); assert.equal((await hosted("app.flightpr.it", `/${proposal.slug}`)).status, 404);
  const data = Object.fromEntries(Object.entries(proposal).filter(([key]) => !["id", "created_at", "updated_at", "public_url", "preview_url", "noindex", "in_sitemap"].includes(key)));
  const edit = await fetch(`${base}/api/intranet/landings?id=${proposal.id}`, { method: "PATCH", headers: { Cookie: staffCookie, Origin: base, "Content-Type": "application/json" }, body: JSON.stringify({ ...data, description: "Modifica fatta dall’editor staff." }) }); assert.equal(edit.status, 200);
  const conflict = await proposalSdk.callTool({ name: "flight_publish_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at } }); assert.equal(conflict.structuredContent.status, 409);
  const fetched = await proposalSdk.callTool({ name: "flight_get_landing", arguments: { id: proposal.id } }); proposal = fetched.structuredContent.landing; assert.equal(proposal.description, "Modifica fatta dall’editor staff.");
  const patch = await proposalSdk.callTool({ name: "flight_update_landing", arguments: { id: proposal.id, expected_updated_at: proposal.updated_at, changes: { hero_subtitle: "Ultima bozza verificata" } } }); assert.ok(!patch.isError, JSON.stringify(patch));
  const locationResponse = await fetch(`${base}/api/intranet/landings`, { method: "POST", headers: { Cookie: staffCookie, Origin: base, "Content-Type": "application/json" }, body: JSON.stringify({ ...data, slug: "location-isolata-mcp", template: "location" }) }); assert.equal(locationResponse.status, 201); const location = await locationResponse.json();
  assert.equal((await proposalSdk.callTool({ name: "flight_get_landing", arguments: { id: location.id } })).structuredContent.status, 404);
  await proposalSdk.close();
});

integration("registered code proposal has direct app routing, noindex, sandbox and no sitemap entry", async () => {
  const { readFile } = await import('node:fs/promises');
  const entries = JSON.parse(await readFile(new URL('../data/code-proposals.json', import.meta.url), 'utf8'));
  for (const {slug} of entries) {
    const response = await hosted('app.flightpr.it', `/${slug}`); assert.equal(response.status, 200);
    const html = await response.text(); assert.match(html, /noindex, nofollow/); assert.match(html, /Proposta Flight P\.R\./); assert.match(html, /sandbox="allow-scripts"/);
    assert.equal((await hosted('flightpr.it', `/${slug}`)).status,404);
    const canvas=await hosted('app.flightpr.it', `/proposal-canvas/${slug}`);assert.equal(canvas.status,200);assert.match(canvas.headers.get('content-security-policy'),/connect-src 'none'.*form-action 'none'/);
    assert(!(await (await hosted('flightpr.it','/sitemap.xml')).text()).includes(`/${slug}`));
  }
});

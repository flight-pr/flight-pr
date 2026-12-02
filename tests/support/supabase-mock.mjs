// Disposable, loopback-only service for integration tests and visual QA.
// It does not implement or validate PostgreSQL RLS; those policies must also be
// checked against the configured Supabase project before production use.
import { createServer } from "node:http";
import { createHmac, randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
export const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
export const STAFF_ID = "22222222-2222-4222-8222-222222222222";
export const NONSTAFF_ID = "33333333-3333-4333-8333-333333333333";
export const TEST_PASSWORD = "fixture-password-only-2026";
export async function startMockService(port = 0) {
  const tables = { staff_profiles: [
    { id: ADMIN_ID, name: "Andrea Demo", email: "admin@example.test", role: "admin", active: true, created_at: new Date().toISOString() },
    { id: STAFF_ID, name: "Giulia Demo", email: "staff@example.test", role: "staff", active: true, created_at: new Date().toISOString() },
  ], site_pages: [], mcp_oauth_clients: [], mcp_oauth_codes: [], mcp_oauth_tokens: [], contact_requests: [], portfolio_albums: [], contacts: [], contact_activities: [], landing_pages: [], transfers: [], transfer_files: [], quote_settings: [{ id: "default", values: {} }] };
  function user(id) { return { id, aud: "authenticated", role: "authenticated", email: tables.staff_profiles.find((s) => s.id === id)?.email || "outside@example.test", email_confirmed_at: new Date().toISOString(), app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, identities: [], created_at: new Date().toISOString() }; }
  const authUsers = new Map([ADMIN_ID, STAFF_ID, NONSTAFF_ID].map((id) => [id, user(id)]));
  const passwords = new Map([...authUsers.keys()].map((id) => [id, TEST_PASSWORD]));
  function session(id) {
    const enc = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
    const input = `${enc({ alg: "HS256", typ: "JWT" })}.${enc({ sub: id, aud: "authenticated", role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 })}`;
    return { access_token: `${input}.${createHmac("sha256", "test-only").update(input).digest("base64url")}`, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "fixture-refresh-token", user: user(id) };
  }
  const mediaObjects = new Map();
  const requestLimits = new Map();
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    res.setHeader("Content-Type", "application/json");
    const origin = req.headers.origin; if (origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info, x-supabase-api-version"); res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,HEAD,OPTIONS");
    const send = (value, status = 200) => { res.statusCode = status; res.end(JSON.stringify(value)); };
    if (req.method === "OPTIONS") { res.end(); return; }
    if (url.pathname.startsWith("/site-assets/")) {
      if (req.method === "PUT") { const chunks = []; for await (const chunk of req) chunks.push(chunk); mediaObjects.set(url.pathname, { body: Buffer.concat(chunks), type: req.headers["content-type"], cache: req.headers["cache-control"] }); res.setHeader("ETag", '"fixture-etag"'); res.statusCode = 200; res.end(); return; }
      const object = mediaObjects.get(url.pathname);
      if (!object) { res.statusCode = 404; res.end(); return; }
      res.setHeader("Content-Type", object.type || "image/webp"); res.setHeader("Cache-Control", object.cache || "public"); res.end(object.body); return;
    }
    let raw = ""; for await (const chunk of req) raw += chunk; const body = raw ? JSON.parse(raw) : {};
    const authorization = req.headers.authorization || ""; let id;
    try { id = JSON.parse(Buffer.from(authorization.replace("Bearer ", "").split(".")[1], "base64url").toString()).sub; } catch { /* Anonymous or service key. */ }
    if (url.pathname === "/auth/v1/token") {
      const member = [...authUsers.values()].find((u) => u.email === body.email);
      if (!member || body.password !== passwords.get(member.id)) return send({ msg: "Invalid credentials" }, 400);
      return send(session(member.id));
    }
    if (url.pathname === "/auth/v1/user") return id && authUsers.has(id) ? send(authUsers.get(id)) : send({ msg: "Invalid token" }, 401);
    if (url.pathname === "/auth/v1/logout") return send({});
    if (url.pathname === "/auth/v1/invite" || url.pathname === "/auth/v1/admin/users" && req.method === "POST") {
      if (authorization !== "Bearer mock-service-key") return send({ msg: "Forbidden" }, 403);
      if ([...authUsers.values()].some((u) => u.email.toLowerCase() === body.email.toLowerCase())) return send({ msg: "User already registered" }, 422);
      const newUser = { ...user(randomUUID()), email: body.email, user_metadata: body.user_metadata || body.data || {} };
      authUsers.set(newUser.id, newUser); passwords.set(newUser.id, body.password || TEST_PASSWORD);
      return send(newUser);
    }
    if (url.pathname.startsWith("/auth/v1/admin/users/") && req.method === "DELETE") {
      if (authorization !== "Bearer mock-service-key") return send({ msg: "Forbidden" }, 403);
      const targetId = url.pathname.split("/").at(-1);
      if (!authUsers.has(targetId)) return send({ msg: "User not found" }, 404);
      const member = tables.staff_profiles.find((s) => s.id === targetId);
      if (member?.active && member.role === "admin" && !tables.staff_profiles.some((s) => s.id !== targetId && s.active && s.role === "admin")) return send({ msg: "At least one active administrator is required" }, 422);
      const deleted = authUsers.get(targetId); authUsers.delete(targetId); passwords.delete(targetId);
      tables.staff_profiles = tables.staff_profiles.filter((s) => s.id !== targetId);
      for (const [table, field] of [["contacts", "owner_id"], ["contact_activities", "author_id"], ["transfers", "created_by"], ["quote_settings", "updated_by"]]) {
        for (const row of tables[table]) if (row[field] === targetId) row[field] = null;
      }
      return send(deleted);
    }
    if (url.pathname === "/rest/v1/rpc/submit_contact_request" && req.method === "POST") {
      if (authorization !== "Bearer mock-service-key") return send({ message: "Forbidden" }, 403);
      const request = body.p_request;
      if (tables.contact_requests.some((item) => item.id === request.id)) return send(request.id);
      const attempts = requestLimits.get(body.p_key) || 0;
      if (attempts >= 5) return send({ code: "P0001", message: "contact_request_rate_limit" }, 400);
      requestLimits.set(body.p_key, attempts + 1);
      tables.contact_requests.push({ ...request, status: "Nuova", privacy_accepted_at: new Date().toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
      return send(request.id);
    }
    if (url.pathname === "/rest/v1/rpc/exchange_mcp_oauth_token" && req.method === "POST") {
      if (authorization !== "Bearer mock-service-key") return send({ message: "Forbidden" }, 403);
      let grant; let previous;
      if (body.p_grant_type === "authorization_code") grant = tables.mcp_oauth_codes.find((row) => row.code_hash === body.p_old_hash && row.client_id === body.p_client_id && row.resource === body.p_resource && row.redirect_uri === body.p_redirect_uri && row.code_challenge === body.p_code_challenge && row.expires_at > new Date().toISOString());
      else if (body.p_grant_type === "refresh_token") {
        previous = tables.mcp_oauth_tokens.find((row) => row.refresh_hash === body.p_old_hash && row.client_id === body.p_client_id && row.resource === body.p_resource);
        if (previous?.revoked_at) {
          for (const row of tables.mcp_oauth_tokens) if (row.family_id === previous.family_id) row.revoked_at = new Date().toISOString();
          return send({ error: "invalid_grant" });
        }
        if (previous && previous.refresh_expires_at > new Date().toISOString()) grant = previous;
        if (grant && body.p_scope && body.p_scope.split(" ").some((scope) => !grant.scope.split(" ").includes(scope))) return send({ error: "invalid_scope" });
      }
      if (!grant || !tables.staff_profiles.some((row) => row.id === grant.user_id && row.active)) return send({ error: "invalid_grant" });
      const scope = body.p_scope || grant.scope;
      if (previous) previous.revoked_at = new Date().toISOString();
      else tables.mcp_oauth_codes = tables.mcp_oauth_codes.filter((row) => row !== grant);
      tables.mcp_oauth_tokens.push({ id: randomUUID(), client_id: grant.client_id, user_id: grant.user_id, resource: grant.resource, scope, family_id: previous?.family_id || randomUUID(), revoked_at: null, access_hash: body.p_access_hash, refresh_hash: body.p_refresh_hash, expires_at: new Date(Date.now() + 3600000).toISOString(), refresh_expires_at: previous?.refresh_expires_at || new Date(Date.now() + 30 * 86400000).toISOString(), created_at: new Date().toISOString() });
      return send({ scope });
    }
    if (url.pathname === "/rest/v1/rpc/consume_mcp_oauth_limit" && req.method === "POST") return send(true);
    if (url.pathname === "/rest/v1/rpc/revoke_mcp_oauth_token" && req.method === "POST") {
      if (authorization !== "Bearer mock-service-key") return send({ message: "Forbidden" }, 403);
      const token = tables.mcp_oauth_tokens.find((row) => row.client_id === body.p_client_id && [row.access_hash, row.refresh_hash].includes(body.p_hash));
      if (token) for (const row of tables.mcp_oauth_tokens) if (row.family_id === token.family_id) row.revoked_at = new Date().toISOString();
      return send(null);
    }
    const requestedTable = url.pathname.split("/")[3];
    const publicPageView = requestedTable === "published_site_pages";
    const table = publicPageView ? "site_pages" : requestedTable;
    if (!tables[table]) return send({ code: "PGRST205", message: "Not found" }, 404);
    if (publicPageView && req.method !== "GET") return send({ message: "Forbidden" }, 403);
    let rows = tables[table].filter((row) => (!publicPageView || row.published !== null) && [...url.searchParams].every(([key, filter]) => {
      if (["select", "order", "limit", "offset", "or"].includes(key)) return true;
      if (filter.startsWith("eq.")) return String(row[key]) === filter.slice(3);
      if (filter.startsWith("gt.")) return row[key] > filter.slice(3);
      if (filter === "is.null") return row[key] == null;
      return true;
    }));
    const accept = req.headers.accept || "";
    if (req.method === "POST") {
      const items = Array.isArray(body) ? body : [body]; rows = items.map((item) => ({ id: randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...(table === "staff_profiles" ? { active: true } : {}), ...item }));
      for (const row of rows) { if (["landing_pages", "portfolio_albums", "site_pages"].includes(table) && tables[table].some((r) => r.slug === row.slug)) return send({ code: "23505", message: "Duplicate slug" }, 409); }
      tables[table].push(...rows);
      if (table === "contacts") for (const c of rows) tables.contact_activities.push({ id: randomUUID(), contact_id: c.id, author_id: id, body: `Contatto creato · ${c.status}`, created_at: new Date().toISOString() });
      res.statusCode = 201;
    }
    if (req.method === "PATCH") for (const row of rows) { if (table === "contacts" && body.status !== row.status) tables.contact_activities.push({ id: randomUUID(), contact_id: row.id, author_id: id, body: `Stato: ${row.status} → ${body.status}`, created_at: new Date().toISOString() }); Object.assign(row, body, { ...(table === "site_pages" && { version: row.version + 1 }), updated_at: new Date().toISOString() }); }
    if (req.method === "DELETE") { tables[table] = tables[table].filter((r) => !rows.includes(r)); if (table === "contacts") tables.contact_activities = tables.contact_activities.filter((a) => !rows.some((r) => r.id === a.contact_id)); }
    res.setHeader("Content-Range", `0-${Math.max(0, rows.length - 1)}/${rows.length}`);
    if (req.method === "HEAD") { res.end(); return; }
    const order = url.searchParams.get("order"); if (order) { const [field, dir] = order.split("."); rows = [...rows].sort((a, b) => String(a[field]).localeCompare(String(b[field])) * (dir === "desc" ? -1 : 1)); }
    const offset = Number(url.searchParams.get("offset") || 0); rows = rows.slice(offset, offset + Number(url.searchParams.get("limit") || 1000));
    if (publicPageView) rows = rows.map(({ id, slug, published, published_at }) => ({ id, slug, published, published_at }));
    if (table === "site_pages" && url.searchParams.get("select")?.includes("title:draft->>title")) rows = rows.map(({ id, slug, draft, version, published_at, updated_at }) => ({ id, slug, title: draft.title, version, published_at, updated_at }));
    if (accept.includes("vnd.pgrst.object")) return rows.length === 1 ? send(rows[0], res.statusCode) : send({ code: "PGRST116", message: "Not found" }, 406);
    return send(rows, res.statusCode);
  });
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  return { server, tables, session, url: `http://127.0.0.1:${server.address().port}` };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const fixture = await startMockService(Number(process.env.MOCK_PORT || 4107)); console.log(`Disposable Supabase fixture: ${fixture.url}`); }

import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { readFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";

// Real PostgreSQL engine, disposable and in memory. HTTP mocks cannot verify RLS,
// grants, PL/pgSQL, constraints or the atomic token-exchange transaction.
const db = new PGlite();
const staff = "11111111-1111-4111-8111-111111111111";
const outsider = "22222222-2222-4222-8222-222222222222";
const client = "33333333-3333-4333-8333-333333333333";
const resource = "https://flightpr.it/api/mcp";
const hash = (value) => createHash("sha256").update(value).digest("hex");
before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create table public.staff_profiles(id uuid primary key, active boolean not null);
    create function public.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
      select exists(select 1 from public.staff_profiles where id::text = current_setting('request.jwt.claim.sub', true) and active);
    $$;
    revoke all on function public.is_staff() from public; grant execute on function public.is_staff() to authenticated;`);
  await db.exec(await readFile(new URL("../supabase/migrations/20261202120000_site_pages_mcp.sql", import.meta.url), "utf8"));
  await db.query("insert into public.staff_profiles values ($1,true)", [staff]);
  await db.query("insert into public.mcp_oauth_clients(id,name,redirect_uris) values($1,'ChatGPT',array['https://chatgpt.com/connector_platform_oauth_redirect'])", [client]);
});
after(async () => db.close());

test("PostgreSQL RLS and column grants prevent public and non-staff draft disclosure", async () => {
  await db.query("insert into public.site_pages(slug,draft,published,published_at) values ('sql-published',$1,$2,now()), ('sql-private',$1,null,null)", [{ title: "Private draft" }, { title: "Public snapshot" }]);
  await db.exec("set role anon");
  try {
    const { rows } = await db.query("select * from public.published_site_pages");
    assert.equal(rows.length, 1); assert.equal(rows[0].published.title, "Public snapshot"); assert.equal(rows[0].draft, undefined);
    await assert.rejects(db.query("select draft from public.site_pages"), /permission denied/);
    await assert.rejects(db.query("select * from public.mcp_oauth_tokens"), /permission denied/);
  } finally { await db.exec("reset role"); }
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [outsider]);
  await db.exec("set role authenticated");
  try { assert.equal((await db.query("select draft from public.site_pages")).rows.length, 0); }
  finally { await db.exec("reset role"); }
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [staff]);
  await db.exec("set role authenticated");
  try {
    assert.equal((await db.query("select draft from public.site_pages")).rows.length, 2);
    await assert.rejects(db.query("update public.site_pages set draft = '{}'::jsonb"), /permission denied/);
  } finally { await db.exec("reset role"); }
});
test("PostgreSQL version trigger preserves published snapshots and blocks reserved or changing addresses", async () => {
  await assert.rejects(db.query("insert into public.site_pages(slug,draft) values('portfolio','{}')"), /check constraint/);
  await assert.rejects(db.query("update public.site_pages set slug='changed-address' where slug='sql-published'"), /addresses cannot be changed/);
  const first = await db.query("update public.site_pages set draft=$1 where slug='sql-published' and version=1 returning version,published", [{ title: "Second draft" }]);
  assert.equal(first.rows[0].version, 2); assert.equal(first.rows[0].published.title, "Public snapshot");
  const conflict = await db.query("update public.site_pages set draft='{}' where slug='sql-published' and version=1 returning id"); assert.equal(conflict.rows.length, 0);
});
async function codeGrant() {
  const code = hash(randomUUID());
  await db.query("insert into public.mcp_oauth_codes(code_hash,client_id,user_id,redirect_uri,resource,scope,code_challenge,expires_at) values($1,$2,$3,'https://chatgpt.com/connector_platform_oauth_redirect',$4,'pages:read pages:write pages:publish',$5,now()+interval '5 minutes')", [code, client, staff, resource, "a".repeat(43)]);
  return code;
}
async function exchange(type, oldHash, overrides = {}) {
  const access = hash(randomUUID()); const refresh = hash(randomUUID());
  const args = { client, resource, redirect: "https://chatgpt.com/connector_platform_oauth_redirect", challenge: "a".repeat(43), scope: null, ...overrides };
  const { rows } = await db.query("select public.exchange_mcp_oauth_token($1,$2,$3,$4,$5,$6,$7,$8,$9) as result", [type, args.client, oldHash, args.resource, args.redirect, args.challenge, args.scope, access, refresh]);
  return { ...rows[0].result, access, refresh };
}
test("PostgreSQL atomically binds and consumes OAuth codes once", async () => {
  const code = await codeGrant();
  for (const overrides of [{ challenge: "b".repeat(43) }, { resource: "https://evil.test" }, { client: randomUUID() }, { redirect: "https://evil.test" }]) assert.equal((await exchange("authorization_code", code, overrides)).error, "invalid_grant");
  const issued = await exchange("authorization_code", code); assert.equal(issued.scope, "pages:read pages:write pages:publish");
  assert.equal((await exchange("authorization_code", code)).error, "invalid_grant");
  const row = (await db.query("select * from public.mcp_oauth_tokens where access_hash=$1", [issued.access])).rows[0];
  assert.equal(row.refresh_hash, issued.refresh); assert.equal(row.access_token, undefined);
});
test("PostgreSQL refresh rotation prevents scope escalation and revokes the family on reuse", async () => {
  const initial = await exchange("authorization_code", await codeGrant());
  assert.equal((await exchange("refresh_token", initial.refresh, { scope: "pages:read admin" })).error, "invalid_scope");
  const rotated = await exchange("refresh_token", initial.refresh, { scope: "pages:read" }); assert.equal(rotated.scope, "pages:read");
  const old = (await db.query("select revoked_at from public.mcp_oauth_tokens where access_hash=$1", [initial.access])).rows[0]; assert.ok(old.revoked_at);
  assert.equal((await exchange("refresh_token", initial.refresh)).error, "invalid_grant");
  const fresh = (await db.query("select revoked_at from public.mcp_oauth_tokens where access_hash=$1", [rotated.access])).rows[0]; assert.ok(fresh.revoked_at);
});
test("PostgreSQL token revocation, expiry and suspended staff fail closed", async () => {
  const issued = await exchange("authorization_code", await codeGrant());
  await db.query("select public.revoke_mcp_oauth_token($1,$2)", [issued.access, client]);
  assert.equal((await exchange("refresh_token", issued.refresh)).error, "invalid_grant");
  const expiredCode = await codeGrant(); await db.query("update public.mcp_oauth_codes set expires_at=now()-interval '1 minute' where code_hash=$1", [expiredCode]);
  assert.equal((await exchange("authorization_code", expiredCode)).error, "invalid_grant");
  const code = await codeGrant(); await db.query("update public.staff_profiles set active=false where id=$1", [staff]);
  try { assert.equal((await exchange("authorization_code", code)).error, "invalid_grant"); }
  finally { await db.query("update public.staff_profiles set active=true where id=$1", [staff]); }
});
test("PostgreSQL OAuth exchange and cleanup functions are server-only", async () => {
  await db.exec("set role authenticated");
  try {
    await assert.rejects(db.query("select public.exchange_mcp_oauth_token('refresh_token',$1,'invalid',$2,'','',null,'','')", [client, resource]), /permission denied/);
    await assert.rejects(db.query("select public.cleanup_mcp_oauth()"), /permission denied/);
    await assert.rejects(db.query("select * from public.mcp_oauth_codes"), /permission denied/);
  } finally { await db.exec("reset role"); }
  await db.query("select public.cleanup_mcp_oauth()");
});
test("PostgreSQL rate limits persist across requests and isolate clients", async () => {
  const key = hash("requester");
  for (let i = 0; i < 30; i++) assert.equal((await db.query("select public.consume_mcp_oauth_limit('register',$1,false) as ok", [key])).rows[0].ok, true);
  assert.equal((await db.query("select public.consume_mcp_oauth_limit('register',$1,false) as ok", [key])).rows[0].ok, false);
  assert.equal((await db.query("select public.consume_mcp_oauth_limit('register',$1,false) as ok", [hash("different-requester")])).rows[0].ok, true);
});

test("code proposals migration protects drafts and reserves slugs across the separate archives", async () => {
  await db.exec('create table public.landing_pages(id uuid primary key default gen_random_uuid(), slug text unique)');
  await db.exec(await readFile(new URL('../supabase/migrations/20261202234215_code_proposals.sql', import.meta.url), 'utf8'));
  await db.query("insert into public.code_proposals(slug,title,created_by) values('reserved-proposal','Demo',$1)",[staff]);
  await assert.rejects(db.query("insert into public.site_pages(slug,draft) values('reserved-proposal','{}')"), /Slug reserved/);
  await assert.rejects(db.query("insert into public.landing_pages(slug) values('reserved-proposal')"), /Slug reserved/);
  await db.query("insert into public.landing_pages(slug) values('landing-reserved')");
  await assert.rejects(db.query("insert into public.code_proposals(slug,title) values('landing-reserved','Demo')"), /Slug already/);
  for(const role of ['anon','authenticated']) {
    await db.exec(`set role ${role}`);
    try { await assert.rejects(db.query('select * from public.code_proposals'), /permission denied/); await assert.rejects(db.query('select * from public.code_proposal_assets'), /permission denied/); }
    finally { await db.exec('reset role'); }
  }
});

import { NextResponse } from "next/server";
import { mcpConfig } from "@/lib/mcp/config";
import { randomToken, readConsent, sameSecret, signConsent } from "@/lib/mcp/crypto";
import { boundedBody, noStoreJson, oauthError, OAuthError } from "@/lib/mcp/http";
import { authorizationRedirect, consentSchema, exchangeToken, issueCode, registerClient, revokeToken, staffForConsent, validateAuthorization } from "@/lib/mcp/oauth";
import { enforceOAuthRateLimit } from "@/lib/mcp/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ operation: string }> };
const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
function cookieValue(request: Request, name: string) { return request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1) || ""; }
function clearConsent(response: NextResponse) {
  const config = mcpConfig(); response.cookies.set(config.consentCookie, "", { path: "/", secure: config.secure, httpOnly: true, sameSite: "lax", maxAge: 0 });
  response.headers.set("Cache-Control", "no-store"); return response;
}
function assertIssuerHost(request: Request) {
  if ((request.headers.get("host") || new URL(request.url).host) !== new URL(mcpConfig().issuer).host) throw new OAuthError("invalid_request", "Usa il dominio del server OAuth.", 400);
}
export async function GET(request: Request, context: Context) {
  try {
    assertIssuerHost(request);
    if ((await context.params).operation !== "authorize") return noStoreJson({ error: "not_found" }, 404);
    const config = mcpConfig();
    const { request: authorization, client } = await validateAuthorization(new URL(request.url).searchParams);
    const staff = await staffForConsent();
    if (!staff) {
      const returnTo = `/api/mcp/oauth/authorize?${new URL(request.url).searchParams}`;
      const login = new URL(config.issuer === "https://dash.flightpr.it" ? "/login" : "/intranet/login", config.issuer);
      login.searchParams.set("returnTo", returnTo);
      const response = NextResponse.redirect(login, 303); response.headers.set("Cache-Control", "no-store"); return response;
    }
    const nonce = randomToken();
    const signed = signConsent({ request: authorization, user: staff.user.id, nonce, exp: Date.now() + 600000 }, config.secret);
    const labels: Record<string, string> = { "proposals:read": "Leggere le proposte Next.js e gli esiti delle build", "proposals:write": "Preparare codice, caricare immagini e verificare anteprime protette", "proposals:publish": "Pubblicare su app.flightpr.it esclusivamente il commit verificato", "pages:read": "Leggere le pagine e le bozze del sito principale", "pages:write": "Creare e modificare le bozze del sito principale", "pages:publish": "Pubblicare e ritirare le pagine del sito principale", "landings:read": "Leggere le Proposte web e le bozze su app.flightpr.it", "landings:write": "Creare e modificare le bozze delle Proposte web", "landings:publish": "Pubblicare e ritirare le Proposte web su app.flightpr.it" };
    const permissions = authorization.scope.split(" ").map((scope) => `<li>${escape(labels[scope])}</li>`).join("");
    // Chrome applies form-action to redirects after a form POST too. The
    // callback was already checked against this client's exact allowlist.
    const callbackOrigin = new URL(authorization.redirect_uri).origin;
    const consentPolicy = `default-src 'none'; style-src 'unsafe-inline'; form-action 'self' ${callbackOrigin}; base-uri 'none'`;
    // HTML form POSTs use navigation mode: no-referrer turns Origin into null.
    // strict-origin preserves the origin checked below without exposing the
    // authorization URL's path, state or other query parameters in Referer.
    const response = new NextResponse(`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin"><meta http-equiv="Content-Security-Policy" content="${escape(consentPolicy)}"><title>Collega Flight P.R.</title><style>body{margin:0;background:#10110e;color:#f6f5ef;font:17px/1.6 system-ui;display:grid;min-height:100vh;place-items:center}main{max-width:560px;padding:40px 24px}h1{font-size:36px;line-height:1.15}p,li{color:#c3c4ba}strong{color:#ff923f}button{font:inherit;padding:12px 20px;cursor:pointer;margin:8px 8px 0 0;border:1px solid #6c6d63;background:transparent;color:inherit}button[value=allow]{background:#ff923f;color:#15150f;border-color:#ff923f}small{overflow-wrap:anywhere;display:block}</style></head><body><main id="main"><strong>FLIGHT P.R.</strong><h1>Collega ${escape(client.name)}</h1><p>Stai autorizzando questa applicazione con l’account <strong>${escape(staff.profile.email)}</strong>.</p><ul>${permissions}</ul><p>Le nuove pagine nascono in bozza. Puoi controllarle nell’area staff e revocare il collegamento in qualsiasi momento.</p><small>Applicazione: ${escape(client.name)}<br>Ritorno a: ${escape(authorization.redirect_uri)}</small><form method="post" action="/api/mcp/oauth/authorize"><input type="hidden" name="nonce" value="${nonce}"><button name="decision" value="allow">Collega l’account</button><button name="decision" value="deny">Annulla</button></form></main></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Security-Policy": `${consentPolicy}; frame-ancestors 'none'`, "Referrer-Policy": "strict-origin" } });
    response.cookies.set(config.consentCookie, signed, { path: "/", secure: config.secure, httpOnly: true, sameSite: "lax", maxAge: 600 });
    return response;
  } catch (error) { return oauthError(error); }
}
export async function POST(request: Request, context: Context) {
  try {
    assertIssuerHost(request);
    const { operation } = await context.params;
    const config = mcpConfig();
    if (operation === "register") {
      await enforceOAuthRateLimit(request, "register");
      if (!request.headers.get("content-type")?.startsWith("application/json")) throw new OAuthError("invalid_request", "Usa application/json.");
      let body: unknown;
      try { body = JSON.parse(await boundedBody(request)); } catch (error) { if (error instanceof OAuthError) throw error; throw new OAuthError("invalid_request", "JSON non valido."); }
      return noStoreJson(await registerClient(body), 201);
    }
    if (!["authorize", "token", "revoke"].includes(operation)) return noStoreJson({ error: "not_found" }, 404);
    if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) throw new OAuthError("invalid_request", "Usa application/x-www-form-urlencoded.");
    const form = new URLSearchParams(await boundedBody(request));
    if ([...new Set(form.keys())].some((key) => form.getAll(key).length !== 1)) throw new OAuthError("invalid_request", "Parametri duplicati.");
    if (operation === "token") { await enforceOAuthRateLimit(request, "token"); return noStoreJson(await exchangeToken(form)); }
    if (operation === "revoke") { await revokeToken(form); return noStoreJson({}); }
    if (request.headers.get("origin") !== config.issuer) throw new OAuthError("access_denied", "Origine non consentita.", 403);
    let consent;
    try { consent = consentSchema.parse(readConsent(cookieValue(request, config.consentCookie), config.secret)); } catch { throw new OAuthError("access_denied", "Richiesta di consenso non valida o scaduta.", 403); }
    if (consent.exp < Date.now() || !sameSecret(consent.nonce, form.get("nonce") || "")) throw new OAuthError("access_denied", "Richiesta di consenso scaduta.", 403);
    const staff = await staffForConsent();
    if (!staff || staff.user.id !== consent.user) throw new OAuthError("access_denied", "Accedi nuovamente con l’account staff.", 403);
    await validateAuthorization(new URLSearchParams(consent.request));
    const decision = form.get("decision");
    if (decision !== "allow" && decision !== "deny") throw new OAuthError("invalid_request", "Scelta non valida.");
    const result = decision === "allow" ? { code: await issueCode(consent.request, staff.user.id) } : { error: "access_denied" };
    return clearConsent(NextResponse.redirect(authorizationRedirect(consent.request, result), 303));
  } catch (error) { return oauthError(error); }
}
export async function OPTIONS() {
  return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "https://chatgpt.com", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Cache-Control": "no-store" } });
}

import "server-only";
import { z } from "zod";
import { adminDb, ApiError, requireStaff } from "@/lib/intranet/server";
import { mcpConfig, MCP_SCOPES, parseScopes, type McpScope } from "./config";
import { tokenHash, randomToken, pkceChallenge } from "./crypto";
import { OAuthError } from "./http";

export type McpIdentity = { userId: string; clientId: string; scopes: McpScope[] };
export const authorizationSchema = z.object({
  response_type: z.literal("code"), client_id: z.uuid(), redirect_uri: z.string().max(2000),
  code_challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/), code_challenge_method: z.literal("S256"),
  state: z.string().max(1024).default(""), resource: z.string().max(2000), scope: z.string().max(200),
}).strict();
export const consentSchema = z.object({ request: authorizationSchema, user: z.uuid(), nonce: z.string().min(40).max(64), exp: z.number() }).strict();
type Authorization = z.infer<typeof authorizationSchema>;
function dbFailure(error: unknown) { if (error) throw new OAuthError("server_error", "Archivio MCP non disponibile. Verifica la migrazione SQL.", 503); }
export async function registerClient(input: unknown) {
  const config = mcpConfig();
  const schema = z.object({
    client_name: z.string().trim().min(1).max(160).default("ChatGPT"),
    redirect_uris: z.array(z.string().max(2000)).min(1).max(5),
    token_endpoint_auth_method: z.literal("none").default("none"),
    grant_types: z.array(z.enum(["authorization_code", "refresh_token"])).default(["authorization_code", "refresh_token"]),
    response_types: z.array(z.literal("code")).default(["code"]),
    scope: z.string().max(200).optional(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new OAuthError("invalid_client_metadata", "Metadati del client non validi.");
  const data = parsed.data;
  if (data.redirect_uris.some((uri) => !config.redirects.includes(uri))) throw new OAuthError("invalid_redirect_uri", "Callback non presente nella lista MCP_REDIRECT_URIS.");
  if (data.scope) { try { parseScopes(data.scope); } catch { throw new OAuthError("invalid_scope", "Permessi non supportati."); } }
  const result = await adminDb().from("mcp_oauth_clients").insert({ name: data.client_name, redirect_uris: data.redirect_uris }).select("id").single();
  dbFailure(result.error);
  if (!result.data) throw new OAuthError("server_error", "Registrazione non riuscita.", 503);
  return { ...data, client_id: result.data.id, client_id_issued_at: Math.floor(Date.now() / 1000), token_endpoint_auth_method: "none" };
}
export async function validateAuthorization(params: URLSearchParams) {
  if (Object.keys(authorizationSchema.shape).some((key) => params.getAll(key).length > 1)) throw new OAuthError("invalid_request", "Parametri OAuth duplicati.");
  // RFC 6749 §3.1 requires ignoring unrecognized authorization parameters.
  // ChatGPT adds ui_locales (and may add other UI hints). Strip those only at
  // the HTTP boundary; keep the canonical signed consent schema strict.
  const input = authorizationSchema.strip().safeParse(Object.fromEntries(params));
  if (!input.success) {
    const fields = [...new Set(input.error.issues.map((issue) => issue.path.join(".")))].join(", ");
    throw new OAuthError("invalid_request", `Richiesta OAuth non valida: verifica ${fields}. Sono richiesti PKCE S256 e resource.`);
  }
  const config = mcpConfig(); const request = input.data;
  if (request.resource !== config.resource) throw new OAuthError("invalid_target", "Risorsa MCP non valida.");
  try { request.scope = parseScopes(request.scope).join(" "); } catch { throw new OAuthError("invalid_scope", "Permessi non supportati."); }
  const { data: client, error } = await adminDb().from("mcp_oauth_clients").select("*").eq("id", request.client_id).maybeSingle();
  dbFailure(error);
  if (!client || !client.redirect_uris.includes(request.redirect_uri) || !config.redirects.includes(request.redirect_uri)) throw new OAuthError("invalid_client", "Client o callback non riconosciuti.");
  return { request, client: { id: client.id as string, name: client.name as string } };
}
export async function issueCode(request: Authorization, user: string) {
  const code = randomToken();
  const result = await adminDb().from("mcp_oauth_codes").insert({ code_hash: tokenHash(code), client_id: request.client_id, user_id: user, redirect_uri: request.redirect_uri, resource: request.resource, scope: request.scope, code_challenge: request.code_challenge, expires_at: new Date(Date.now() + 300000).toISOString() });
  dbFailure(result.error); return code;
}
export function authorizationRedirect(request: Authorization, result: { code: string } | { error: string }) {
  const url = new URL(request.redirect_uri);
  for (const [key, value] of Object.entries(result)) url.searchParams.set(key, value);
  if (request.state) url.searchParams.set("state", request.state);
  url.searchParams.set("iss", mcpConfig().issuer);
  return url.href;
}
async function activeStaff(id: string) {
  const { data, error } = await adminDb().from("staff_profiles").select("id,active").eq("id", id).maybeSingle();
  dbFailure(error);
  if (!data?.active) throw new OAuthError("invalid_grant", "Account staff non abilitato.", 401);
}
export async function exchangeToken(params: URLSearchParams) {
  const config = mcpConfig(); const grantType = params.get("grant_type");
  const client = params.get("client_id") || "";
  if (!z.uuid().safeParse(client).success) throw new OAuthError("invalid_client", "Client non valido.", 401);
  if (params.get("resource") !== config.resource) throw new OAuthError("invalid_target", "Risorsa MCP non valida.");
  let oldHash: string;
  let challenge = "";
  let narrowedScope: string | null = null;
  if (grantType === "authorization_code") {
    const code = params.get("code") || ""; const verifier = params.get("code_verifier") || "";
    if (!/^[A-Za-z0-9_-]{43}$/.test(code) || !/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) throw new OAuthError("invalid_grant", "Codice o verifica PKCE non validi.");
    oldHash = tokenHash(code); challenge = pkceChallenge(verifier);
  } else if (grantType === "refresh_token") {
    const refresh = params.get("refresh_token") || "";
    if (!/^[A-Za-z0-9_-]{43}$/.test(refresh)) throw new OAuthError("invalid_grant", "Refresh token non valido.");
    oldHash = tokenHash(refresh);
    const scopes = params.get("scope");
    if (scopes) {
      try { narrowedScope = parseScopes(scopes).join(" "); } catch { throw new OAuthError("invalid_scope", "Permessi non validi."); }
    }
  } else throw new OAuthError("unsupported_grant_type", "Usa authorization_code o refresh_token.");
  const access = randomToken(); const refresh = randomToken();
  const { data, error } = await adminDb().rpc("exchange_mcp_oauth_token", {
    p_grant_type: grantType, p_client_id: client, p_old_hash: oldHash, p_resource: config.resource,
    p_redirect_uri: params.get("redirect_uri") || "", p_code_challenge: challenge,
    p_scope: narrowedScope,
    p_access_hash: tokenHash(access), p_refresh_hash: tokenHash(refresh),
  });
  dbFailure(error);
  if (!data || data.error) throw new OAuthError(data?.error || "invalid_grant", "Codice o connessione scaduti, revocati o non validi.");
  return { access_token: access, token_type: "Bearer", expires_in: 3600, refresh_token: refresh, scope: data.scope };
}
export async function authenticateMcp(request: Request): Promise<McpIdentity> {
  const config = mcpConfig();
  const match = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(request.headers.get("authorization") || "");
  if (!match) throw new OAuthError("invalid_token", "Collega il tuo account staff.", 401);
  const { data, error } = await adminDb().from("mcp_oauth_tokens").select("user_id,client_id,scope,resource").eq("access_hash", tokenHash(match[1])).eq("resource", config.resource).is("revoked_at", null).gt("expires_at", new Date().toISOString()).maybeSingle();
  dbFailure(error);
  if (!data) throw new OAuthError("invalid_token", "Connessione scaduta o revocata.", 401);
  try { await activeStaff(data.user_id); } catch (error) {
    if (error instanceof OAuthError && error.error === "invalid_grant") throw new OAuthError("invalid_token", "Account staff non abilitato.", 401);
    throw error;
  }
  return { userId: data.user_id, clientId: data.client_id, scopes: parseScopes(data.scope) };
}
export async function staffForConsent() {
  try { return await requireStaff(); } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    if (error instanceof ApiError) throw new OAuthError("access_denied", error.message, error.status);
    throw error;
  }
}
export async function revokeToken(params: URLSearchParams) {
  const token = params.get("token") || ""; const clientId = params.get("client_id");
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) || !z.uuid().safeParse(clientId).success) return;
  const result = await adminDb().rpc("revoke_mcp_oauth_token", { p_hash: tokenHash(token), p_client_id: clientId });
  dbFailure(result.error);
}
export function serverMetadata() {
  const { issuer } = mcpConfig();
  return { issuer, authorization_endpoint: `${issuer}/api/mcp/oauth/authorize`, token_endpoint: `${issuer}/api/mcp/oauth/token`, registration_endpoint: `${issuer}/api/mcp/oauth/register`, revocation_endpoint: `${issuer}/api/mcp/oauth/revoke`, scopes_supported: MCP_SCOPES, response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], token_endpoint_auth_methods_supported: ["none"], code_challenge_methods_supported: ["S256"], authorization_response_iss_parameter_supported: true };
}

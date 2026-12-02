import { mcpConfig } from "./config";

export class OAuthError extends Error {
  constructor(public error: string, message: string, public status = 400) { super(message); }
}
export function noStoreJson(value: unknown, status = 200, headers?: HeadersInit) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store", Pragma: "no-cache", ...headers } });
}
export function oauthError(error: unknown) {
  if (error instanceof OAuthError) return noStoreJson({ error: error.error, error_description: error.message }, error.status, error.status === 429 ? { "Retry-After": "60" } : undefined);
  return noStoreJson({ error: "server_error", error_description: "Connessione MCP non disponibile. Verifica configurazione e migrazione." }, 503);
}
export async function boundedBody(request: Request, max = 32768) {
  if (Number(request.headers.get("content-length")) > max) throw new OAuthError("invalid_request", "Richiesta troppo grande.", 413);
  const reader = request.body?.getReader(); if (!reader) return "";
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); throw new OAuthError("invalid_request", "Richiesta troppo grande.", 413); }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
export function authChallenge(scope = "landings:read", error?: string) {
  const config = mcpConfig();
  return `Bearer resource_metadata="${config.metadataUrl}", scope="${scope}"${error ? `, error="${error}"` : ""}`;
}
export function validateMcpOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const { resource, issuer } = mcpConfig();
  // MCP clients normally use server-to-server requests without Origin. Browser
  // requests must come from an explicitly trusted client or Flight P.R. itself.
  if (origin && ![new URL(resource).origin, issuer, "https://chatgpt.com"].includes(origin)) throw new OAuthError("invalid_request", "Origine non consentita.", 403);
}

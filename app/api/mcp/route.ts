import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { adminDb } from "@/lib/intranet/server";
import { PageStore } from "@/lib/site-pages/store";
import { createFlightMcpServer } from "@/lib/mcp/server";
import { authenticateMcp } from "@/lib/mcp/oauth";
import { authChallenge, noStoreJson, oauthError, OAuthError, validateMcpOrigin } from "@/lib/mcp/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;
export async function POST(request: Request) {
  let server;
  try {
    validateMcpOrigin(request);
    const identity = await authenticateMcp(request);
    if (!identity.scopes.includes("pages:read")) throw new OAuthError("insufficient_scope", "Permesso pages:read richiesto.", 403);
    server = createFlightMcpServer(identity, new PageStore(adminDb(), identity.userId));
    // Stateless transport is safe on Vercel: no session or SSE stream is kept in memory.
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 1024 * 1024 });
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    const body = await response.arrayBuffer();
    const headers = new Headers(response.headers); headers.set("Cache-Control", "no-store");
    return new Response(body.byteLength ? body : null, { status: response.status, headers });
  } catch (error) {
    if (error instanceof OAuthError && [401, 403].includes(error.status)) return noStoreJson({ error: error.error, error_description: error.message }, error.status, { "WWW-Authenticate": authChallenge("pages:read", error.error) });
    return oauthError(error);
  } finally { await server?.close(); }
}
export async function GET(request: Request) {
  try { validateMcpOrigin(request); await authenticateMcp(request); return noStoreJson({ error: "method_not_allowed" }, 405, { Allow: "POST" }); }
  catch (error) {
    if (error instanceof OAuthError && error.status === 401) return noStoreJson({ error: error.error }, 401, { "WWW-Authenticate": authChallenge() });
    return oauthError(error);
  }
}
export const DELETE = GET;

import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { adminDb } from "@/lib/intranet/server";
import { PageStore } from "@/lib/site-pages/store";
import { createFlightMcpServer } from "@/lib/mcp/server";
import { authenticateMcp } from "@/lib/mcp/oauth";
import { LandingStore } from "@/lib/mcp/landings";
import { authChallenge, noStoreJson, oauthError, OAuthError, validateMcpOrigin } from "@/lib/mcp/http";

import { CodeProposalService } from "@/lib/code-proposals/service";
import { RemoteProposalProviders } from "@/lib/code-proposals/providers";
import { ProposalAssets } from "@/lib/code-proposals/assets";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
export async function POST(request: Request) {
  let server;
  try {
    validateMcpOrigin(request);
    const identity = await authenticateMcp(request);
    const db = adminDb();
    server = createFlightMcpServer(identity, new PageStore(db, identity.userId), new LandingStore(db), new CodeProposalService(db, identity.userId, new RemoteProposalProviders()), new ProposalAssets(db));
    // Stateless transport is safe on Vercel: no session or SSE stream is kept in memory.
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 1024 * 1024 });
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    const body = await response.arrayBuffer();
    const headers = new Headers(response.headers); headers.set("Cache-Control", "no-store");
    return new Response(body.byteLength ? body : null, { status: response.status, headers });
  } catch (error) {
    if (error instanceof OAuthError && [401, 403].includes(error.status)) return noStoreJson({ error: error.error, error_description: error.message }, error.status, { "WWW-Authenticate": authChallenge("landings:read", error.error) });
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

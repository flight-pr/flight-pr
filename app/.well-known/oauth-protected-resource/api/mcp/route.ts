import { mcpConfig, MCP_SCOPES } from "@/lib/mcp/config";
import { noStoreJson, oauthError } from "@/lib/mcp/http";
export const dynamic = "force-dynamic";
export function GET() {
  try { const config = mcpConfig(); return noStoreJson({ resource: config.resource, authorization_servers: [config.issuer], scopes_supported: MCP_SCOPES, bearer_methods_supported: ["header"], resource_name: "Flight P.R. — Proposte web e pagine" }); }
  catch (error) { return oauthError(error); }
}

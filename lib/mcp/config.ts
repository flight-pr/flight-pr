export const MCP_SCOPES = ["pages:read", "pages:write", "pages:publish", "landings:read", "landings:write", "landings:publish", "proposals:read", "proposals:write", "proposals:publish"] as const;
export type McpScope = typeof MCP_SCOPES[number];
export function mcpConfig() {
  if (process.env.MCP_ENABLED !== "true") throw new Error("MCP_DISABLED");
  const resource = new URL(process.env.MCP_PUBLIC_URL || "https://flightpr.it/api/mcp");
  const issuer = new URL(process.env.MCP_AUTH_ORIGIN || "https://dash.flightpr.it");
  const local = (url: URL) => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  for (const url of [resource, issuer]) {
    if (url.protocol !== "https:" && !(url.protocol === "http:" && local(url))) throw new Error("MCP_INVALID_CONFIG");
    if (url.username || url.password || url.search || url.hash) throw new Error("MCP_INVALID_CONFIG");
  }
  if (resource.pathname !== "/api/mcp" || issuer.pathname !== "/") throw new Error("MCP_INVALID_CONFIG");
  const secret = process.env.MCP_OAUTH_SECRET || "";
  if (Buffer.byteLength(secret) < 32) throw new Error("MCP_INVALID_CONFIG");
  const redirects = (process.env.MCP_REDIRECT_URIS || "https://chatgpt.com/connector_platform_oauth_redirect").split(",").map((value) => value.trim()).filter(Boolean);
  for (const value of redirects) {
    const url = new URL(value);
    // Explicit loopback callbacks are valid for desktop OAuth clients, including
    // when the resource server itself is hosted in production (RFC 8252).
    if (url.protocol !== "https:" && !(url.protocol === "http:" && local(url))) throw new Error("MCP_INVALID_CONFIG");
    if (url.username || url.password || url.hash) throw new Error("MCP_INVALID_CONFIG");
  }
  return { resource: resource.href, issuer: issuer.origin, secret, redirects, secure: issuer.protocol === "https:",
    consentCookie: issuer.protocol === "https:" ? "__Host-flight-mcp-consent" : "flight-mcp-consent",
    metadataUrl: `${resource.origin}/.well-known/oauth-protected-resource/api/mcp`,
  };
}
export function parseScopes(value: string) {
  const scopes = [...new Set(value.split(" ").filter(Boolean))];
  if (!scopes.length || scopes.some((scope) => !(MCP_SCOPES as readonly string[]).includes(scope))) throw new Error("invalid_scope");
  for (const scope of scopes) if (!scopes.includes(`${scope.split(":")[0]}:read`)) throw new Error("invalid_scope");
  return scopes as McpScope[];
}

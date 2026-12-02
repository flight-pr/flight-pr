import { createHmac } from "node:crypto";
import { adminDb } from "@/lib/intranet/server";
import { mcpConfig } from "./config";
import { OAuthError } from "./http";

export async function enforceOAuthRateLimit(request: Request, action: "register" | "token") {
  const { secret } = mcpConfig();
  // Follow the existing contact endpoint: only trust Vercel's platform header;
  // arbitrary forwarded headers on other hosts never select a separate bucket.
  const address = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown" : "local";
  for (const global of [false, true]) {
    const key = createHmac("sha256", secret).update(`mcp-oauth:${action}:${global ? "global" : address}`).digest("hex");
    const { data, error } = await adminDb().rpc("consume_mcp_oauth_limit", { p_action: action, p_key: key, p_global: global });
    if (error) throw new OAuthError("server_error", "Controllo accessi MCP non disponibile.", 503);
    if (!data) throw new OAuthError("temporarily_unavailable", "Troppe richieste. Riprova tra poco.", 429);
  }
}

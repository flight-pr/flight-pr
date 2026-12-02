import { noStoreJson, oauthError } from "@/lib/mcp/http";
import { serverMetadata } from "@/lib/mcp/oauth";
export const dynamic = "force-dynamic";
export function GET() { try { return noStoreJson(serverMetadata()); } catch (error) { return oauthError(error); } }

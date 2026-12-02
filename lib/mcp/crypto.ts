import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const randomToken = () => randomBytes(32).toString("base64url");
export const tokenHash = (value: string) => createHash("sha256").update(value).digest("hex");
export const pkceChallenge = (value: string) => createHash("sha256").update(value).digest("base64url");
export function sameSecret(left: string, right: string) {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function signConsent(payload: Record<string, unknown>, secret: string) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${createHmac("sha256", secret).update(`mcp-consent:${data}`).digest("base64url")}`;
}
export function readConsent(value: string, secret: string): unknown {
  const [data, signature, extra] = value.split(".");
  if (!data || !signature || extra || !sameSecret(signature, createHmac("sha256", secret).update(`mcp-consent:${data}`).digest("base64url"))) throw new Error("invalid_consent");
  return JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
}

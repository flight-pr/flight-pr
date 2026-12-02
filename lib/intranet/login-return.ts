export function safeLoginReturnTo(value: string | undefined) {
  // Only the OAuth consent flow needs a preserved destination. Never accept an
  // external URL or arbitrary path from the login query string.
  if (!value || value.length > 8000 || !value.startsWith("/api/mcp/oauth/authorize?")) return "/intranet";
  try {
    const url = new URL(value, "https://staff.invalid");
    if (url.origin !== "https://staff.invalid" || url.pathname !== "/api/mcp/oauth/authorize" || url.hash) return "/intranet";
    return `${url.pathname}${url.search}`;
  } catch { return "/intranet"; }
}

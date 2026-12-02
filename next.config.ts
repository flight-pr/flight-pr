import type { NextConfig } from "next";
import codeProposals from "./data/code-proposals.json";

const assetOrigin = new URL(process.env.SITE_ASSETS_URL || "https://drive.flightpr.it");
const nextConfig: NextConfig = {
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  experimental: { agentUpgrade: "security" },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: assetOrigin.hostname, port: "", pathname: "/media/**", search: "" },
      { protocol: "https", hostname: "images.unsplash.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "i0.wp.com", port: "", pathname: "/flightpr.net/**" },
    ],
    formats: ["image/webp"],
    qualities: [75, 85],
    maximumRedirects: 0,
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'" },
    ] }, {
      // This exact match follows the global rule so the consent form preserves
      // Origin without sending the OAuth URL's path/query as its Referer.
      source: "/api/mcp/oauth/authorize",
      headers: [{ key: "Referrer-Policy", value: "strict-origin" }],
    }, {
      source: "/proposal-canvas/:slug",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Content-Security-Policy", value: `sandbox allow-scripts; default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' ${assetOrigin.origin} data: blob:; font-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'` },
      ],
    }, {
      source: "/media/proposals/:path*",
      has: [{ type: "host" as const, value: ".*\\.vercel\\.app" }],
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }, {
      source: "/_next/static/:path*",
      headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
    }, ...codeProposals.map((entry: { slug: string }) => ({
      source: `/${entry.slug}`,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; frame-src 'self'" }],
    }))];
  },
};

export default nextConfig;

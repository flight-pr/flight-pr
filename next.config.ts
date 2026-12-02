import type { NextConfig } from "next";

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
    }];
  },
};

export default nextConfig;

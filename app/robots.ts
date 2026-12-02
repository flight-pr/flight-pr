import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { codeProposals } from "@/lib/code-proposals/registry";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/intranet", "/api/", "/t/", "/lp/", "/portfolio/demo-", "/veronica", "/elimua", "/manzone", "/private-robots", "/proposal-canvas/", ...codeProposals.map((entry) => `/${entry.slug}`)],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

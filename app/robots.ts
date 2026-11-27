import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/intranet", "/api/", "/t/", "/lp/", "/portfolio/demo-", "/veronica", "/elimua", "/manzone", "/private-robots"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

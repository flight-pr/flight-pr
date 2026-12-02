import type { MetadataRoute } from "next";
import { publishedProjects } from "@/lib/portfolio/server";
import { absoluteUrl } from "@/lib/seo";
import { publishedSitePages } from "@/lib/site-pages/public";
import { isCodeProposal } from "@/lib/code-proposals/registry";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [albums, pages] = await Promise.all([publishedProjects(), publishedSitePages()]);
  return [
    ...["/", "/matrimoni", "/portfolio", "/contatti"].map((path) => ({ url: absoluteUrl(path) })),
    ...pages.filter((page) => !isCodeProposal(page.slug)).map((page) => ({ url: absoluteUrl(`/${page.slug}`), lastModified: new Date(page.published_at) })),
    ...albums.map((album) => ({
      url: absoluteUrl(`/portfolio/${album.slug}`),
      ...(album.updated_at && !Number.isNaN(Date.parse(album.updated_at)) ? { lastModified: new Date(album.updated_at) } : {}),
      images: [...new Set([album.cover, ...album.images.map((image) => image.src)])].map(absoluteUrl),
    })),
  ];
}

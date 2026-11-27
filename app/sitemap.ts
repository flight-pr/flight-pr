import type { MetadataRoute } from "next";
import { publishedProjects } from "@/lib/portfolio/server";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const albums = await publishedProjects();
  return [
    ...["/", "/matrimoni", "/portfolio", "/contatti"].map((path) => ({ url: absoluteUrl(path) })),
    ...albums.map((album) => ({
      url: absoluteUrl(`/portfolio/${album.slug}`),
      ...(album.updated_at && !Number.isNaN(Date.parse(album.updated_at)) ? { lastModified: new Date(album.updated_at) } : {}),
      images: [...new Set([album.cover, ...album.images.map((image) => image.src)])].map(absoluteUrl),
    })),
  ];
}

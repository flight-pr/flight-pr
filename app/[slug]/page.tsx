import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SitePageContent } from "@/components/site-page";
import { publicSitePage } from "@/lib/site-pages/public";
import { pageSlugSchema } from "@/lib/site-pages/schema";
import { absoluteUrl, jsonLd, organizationId, pageMetadata } from "@/lib/seo";
import { codeProposal } from "@/lib/code-proposals/registry";
import { CodeProposalFrame } from "@/components/code-proposal";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ slug: string }> };
async function getPage(slug: string) { return pageSlugSchema.safeParse(slug).success ? publicSitePage(slug) : null; }
export async function generateMetadata({ params }: Context): Promise<Metadata> {
  const { slug } = await params;
  const proposal = codeProposal(slug);
  if (proposal) return { title: { absolute: `${proposal.title} · Proposta Flight P.R.` }, robots: { index: false, follow: false }, alternates: { canonical: `https://app.flightpr.it/${slug}` } };
  const page = await getPage(slug);
  if (!page) return { title: "Pagina non trovata", robots: { index: false, follow: false } };
  return pageMetadata({ title: page.published.title, description: page.published.description, path: `/${slug}`, ...(page.published.hero_image && { image: page.published.hero_image.src }) });
}
export default async function PublicSitePage({ params }: Context) {
  const { slug } = await params;
  const proposal = codeProposal(slug);
  if (proposal) return <CodeProposalFrame {...proposal}/>;
  const page = await getPage(slug);
  if (!page) notFound();
  return <main id="main"><SitePageContent content={page.published}/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@type": "WebPage", name: page.published.title, description: page.published.description, url: absoluteUrl(`/${slug}`), dateModified: page.published_at, inLanguage: "it-IT", publisher: { "@id": organizationId } }) }}/></main>;
}

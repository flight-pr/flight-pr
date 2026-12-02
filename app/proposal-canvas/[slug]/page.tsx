import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { codeProposal } from "@/lib/code-proposals/registry";
import { CodeProposalCanvas } from "@/components/code-proposal-canvas";
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Proposta Flight P.R." };
export default async function ProposalCanvas({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; if (!codeProposal(slug)) notFound();
  return <CodeProposalCanvas slug={slug}/>;
}

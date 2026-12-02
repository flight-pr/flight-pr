import entries from "@/data/code-proposals.json";
export type CodeProposalEntry = { slug: string; title: string; id: string; digest: string };
export const codeProposals = entries as CodeProposalEntry[];
export function codeProposal(slug: string) { return codeProposals.find((entry) => entry.slug === slug); }
export const isCodeProposal = (slug: string) => Boolean(codeProposal(slug));

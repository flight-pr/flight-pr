import { z } from "zod";

export const proposalSlug = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/).min(3).max(80);
export const proposalCreateSchema = z.object({ slug: proposalSlug, title: z.string().trim().min(1).max(160) }).strict();
export const proposalIdSchema = z.object({ id: z.uuid() }).strict();
export const proposalRevisionSchema = proposalIdSchema.extend({ commit: z.string().regex(/^[a-f0-9]{40}$/) }).strict();
export const proposalFileSchema = z.object({ path: z.string().min(1).max(180), content: z.string().max(600000), encoding: z.enum(["utf8", "base64"]).default("utf8") }).strict();
export const prepareProposalSchema = proposalIdSchema.extend({ expected_version: z.number().int().positive(), files: z.array(proposalFileSchema).min(1).max(60), asset_ids: z.array(z.uuid()).max(40).default([]) }).strict();
export const beginAssetSchema = proposalIdSchema.extend({ name: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,100}\.(?:webp|png|jpe?g|avif)$/), size: z.number().int().positive().max(25 * 1024 * 1024), sha256: z.string().regex(/^[a-f0-9]{64}$/), content_type: z.enum(["image/webp", "image/png", "image/jpeg", "image/avif"]) }).strict();
export const assetPartSchema = z.object({ asset_id: z.uuid(), part: z.number().int().min(1).max(5) }).strict();
export const completeAssetSchema = z.object({ asset_id: z.uuid(), parts: z.array(z.object({ ETag: z.string().min(1).max(200), PartNumber: z.number().int().min(1).max(5) }).strict()).min(1).max(5) }).strict();
export type ProposalFile = z.infer<typeof proposalFileSchema>;
export type CodeProposal = { id: string; slug: string; title: string; version: number; branch: string; base_commit: string | null; commit: string | null; digest: string | null; files: string[]; state: "draft" | "preparing" | "prepared" | "verifying" | "verified" | "publishing" | "published"; deployment_id: string | null; verified_commit: string | null; verification_run: number | null; verified_at: string | null; published_url: string | null; created_by: string; created_at: string; updated_at: string };

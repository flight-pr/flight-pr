import { createHash, randomUUID } from "node:crypto";
import { CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand, GetObjectCommand, CopyObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { SupabaseClient } from "@supabase/supabase-js";
import { siteStorage, siteMediaOrigin } from "@/lib/intranet/site-storage";
import { ApiError, dbError } from "@/lib/intranet/server";
import { beginAssetSchema, assetPartSchema, completeAssetSchema } from "./schema";
import { imageType } from "./package";

export class ProposalAssets {
  constructor(private db: SupabaseClient) {}
  private async get(id: string) {
    const result = await this.db.from("code_proposal_assets").select("*").eq("id", id).maybeSingle(); dbError(result.error);
    if (!result.data) throw new ApiError(404, "Caricamento non trovato.");
    return result.data;
  }
  async begin(input: unknown) {
    const data = beginAssetSchema.parse(input);
    const proposal = await this.db.from("code_proposals").select("id").eq("id", data.id).maybeSingle(); dbError(proposal.error);
    if (!proposal.data) throw new ApiError(404, "Proposta inesistente.");
    const id = randomUUID(), key = `staging/code-proposals/${id}/${data.name}`;
    const storage = siteStorage(), Bucket = process.env.R2_SITE_BUCKET!;
    const upload = await storage.send(new CreateMultipartUploadCommand({ Bucket, Key: key, ContentType: data.content_type }));
    const saved = await this.db.from("code_proposal_assets").insert({ id, proposal_id: data.id, name: data.name, size: data.size, sha256: data.sha256, content_type: data.content_type, key, upload_id: upload.UploadId, status: "uploading" }); dbError(saved.error);
    return { asset_id: id, part_size: 5 * 1024 * 1024, parts: Math.ceil(data.size / (5 * 1024 * 1024)), expires_in: 600, instructions: "Chiedi un URL per ogni parte, esegui PUT binario e conserva l’ETag. Completa con le parti ordinate. Il contenuto non passa attraverso MCP." };
  }
  async part(input: unknown) {
    const data = assetPartSchema.parse(input), row = await this.get(data.asset_id);
    if (row.status !== "uploading" || Date.now() - Date.parse(row.created_at) > 86400000 || data.part > Math.ceil(row.size / (5 * 1024 * 1024))) throw new ApiError(409, "Parte o caricamento non valido/scaduto.");
    return { asset_id: row.id, part: data.part, method: "PUT", url: await getSignedUrl(siteStorage(), new UploadPartCommand({ Bucket: process.env.R2_SITE_BUCKET!, Key: row.key, UploadId: row.upload_id, PartNumber: data.part }), { expiresIn: 600 }), expires_in: 600 };
  }
  async complete(input: unknown) {
    const data = completeAssetSchema.parse(input), row = await this.get(data.asset_id);
    if (row.status === "ready") return { asset_id: row.id, url: row.url, status: "ready" };
    if (row.status !== "uploading" || data.parts.length !== Math.ceil(row.size / (5 * 1024 * 1024)) || data.parts.some((p, i) => p.PartNumber !== i + 1)) throw new ApiError(400, "Elenco delle parti incompleto o non ordinato.");
    const storage = siteStorage(), Bucket = process.env.R2_SITE_BUCKET!;
    await storage.send(new CompleteMultipartUploadCommand({ Bucket, Key: row.key, UploadId: row.upload_id, MultipartUpload: { Parts: data.parts } }));
    const object = await storage.send(new GetObjectCommand({ Bucket, Key: row.key }));
    if (object.ContentLength !== row.size) throw new ApiError(400, "Dimensione asset non corrispondente.");
    const bytes = await object.Body!.transformToByteArray();
    if (bytes.length !== row.size || createHash("sha256").update(bytes).digest("hex") !== row.sha256 || imageType(bytes) !== row.content_type) throw new ApiError(400, "Hash o formato immagine non corrispondente.");
    const key = `media/proposals/${row.proposal_id}/${row.sha256}/${row.name}`;
    await storage.send(new CopyObjectCommand({ Bucket, Key: key, CopySource: `${Bucket}/${row.key}`, ContentType: row.content_type, CacheControl: "public, max-age=31536000, immutable", MetadataDirective: "REPLACE" }));
    await storage.send(new DeleteObjectCommand({ Bucket, Key: row.key }));
    const url = `${siteMediaOrigin()}/${key}`;
    const saved = await this.db.from("code_proposal_assets").update({ status: "ready", url }).eq("id", row.id); dbError(saved.error);
    return { asset_id: row.id, url, status: "ready" };
  }
}

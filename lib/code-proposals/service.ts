import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError, dbError } from "@/lib/intranet/server";
import { reservedPageSlugs } from "@/lib/site-pages/schema";
import { integrationFiles, sha256, validatePackage } from "./package";
import { prepareProposalSchema, proposalCreateSchema, type CodeProposal } from "./schema";
import type { CodeProposalEntry } from "./registry";
import type { GitFile, ProposalProviders } from "./providers";

export class CodeProposalService {
  constructor(private db: SupabaseClient, private actor: string, private providers: ProposalProviders) {}
  async get(id: string): Promise<CodeProposal> {
    const result = await this.db.from("code_proposals").select("*").eq("id", id).maybeSingle(); dbError(result.error);
    if (!result.data) throw new ApiError(404, "Proposta Next.js non trovata.");
    return result.data as CodeProposal;
  }
  private async collision(slug: string, paths: string[], own = false) {
    if (reservedPageSlugs.includes(slug) || ["proposal-canvas", "_next"].includes(slug) || paths.some((p) => p.startsWith(`app/${slug}/`) || p === `public/${slug}` || p.startsWith(`public/${slug}/`))) throw new ApiError(409, "Slug riservato o già presente nel repository.");
    for (const table of ["landing_pages", "site_pages", ...(own ? [] : ["code_proposals"])]) {
      const row = await this.db.from(table).select("id").eq("slug", slug).maybeSingle(); dbError(row.error);
      if (row.data) throw new ApiError(409, "Slug già utilizzato da una landing, dal CMS o da una proposta.");
    }
  }
  async create(input: unknown) {
    const data = proposalCreateSchema.parse(input); const main = await this.providers.main();
    await this.collision(data.slug, main.paths);
    const entries = JSON.parse(await this.providers.read("data/code-proposals.json", main.sha) || "[]") as CodeProposalEntry[];
    if (entries.some((entry) => entry.slug === data.slug)) throw new ApiError(409, "Slug già registrato.");
    const result = await this.db.from("code_proposals").insert({ ...data, created_by: this.actor, state: "draft", version: 1, branch: "", files: [] }).select().single(); dbError(result.error);
    return result.data as CodeProposal;
  }
  async prepare(input: unknown) {
    const data = prepareProposalSchema.parse(input); const proposal = await this.get(data.id);
    if (proposal.version !== data.expected_version || ["preparing", "publishing"].includes(proposal.state)) throw new ApiError(409, "Proposta modificata o operazione già in corso.");
    let packet;
    try { packet = validatePackage(proposal.slug, data.files); } catch (error) { throw new ApiError(400, error instanceof Error ? error.message : "Pacchetto non valido."); }
    const main = await this.providers.main(); await this.collision(proposal.slug, main.paths, true);
    const entries = JSON.parse(await this.providers.read("data/code-proposals.json", main.sha) || "[]") as CodeProposalEntry[];
    if (entries.some((entry) => entry.slug === proposal.slug && entry.id !== proposal.id)) throw new ApiError(409, "Slug registrato da un’altra proposta.");
    const assets: Record<string, string> = {};
    for (const id of data.asset_ids) {
      const result = await this.db.from("code_proposal_assets").select("*").eq("id", id).eq("proposal_id", proposal.id).eq("status", "ready").maybeSingle(); dbError(result.error);
      if (!result.data) throw new ApiError(400, "Asset inesistente, incompleto o appartenente a un’altra proposta.");
      assets[result.data.name] = result.data.url;
    }
    const digest = sha256(`${packet.digest}\n${JSON.stringify(assets)}`);
    const files: GitFile[] = packet.files.map((file) => ({ path: file.path, content: file.encoding === "base64" ? file.bytes.toString("base64") : file.bytes.toString("utf8"), encoding: file.encoding === "base64" ? "base64" : "utf-8" }));
    files.push({ path: `app/_proposals/${proposal.slug}/assets.json`, content: JSON.stringify(assets) });
    for (const old of proposal.files) if ((old.startsWith(`app/_proposals/${proposal.slug}/`) || old.startsWith(`public/media/proposals/${proposal.slug}/`)) && main.paths.includes(old) && !files.some(f => f.path === old)) files.push({ path: old, sha: null });
    files.push(...integrationFiles([...entries.filter((entry) => entry.slug !== proposal.slug), { slug: proposal.slug, title: proposal.title, id: proposal.id, digest }]));
    const locked = await this.db.from("code_proposals").update({ state: "preparing", version: proposal.version + 1, verified_commit: null, verified_at: null, verification_run: null, deployment_id: null }).eq("id", proposal.id).eq("version", proposal.version).eq("state", proposal.state).select().maybeSingle(); dbError(locked.error);
    if (!locked.data) throw new ApiError(409, "La proposta è stata modificata.");
    const branch = `proposal/${proposal.id}/v${proposal.version + 1}`;
    try {
      const commit = await this.providers.commit(main.sha, main.tree, branch, `proposal(${proposal.slug}): prepare revision ${proposal.version + 1}`, files);
      const saved = await this.db.from("code_proposals").update({ state: "prepared", branch, base_commit: main.sha, commit, digest, files: files.map((file) => file.path) }).eq("id", proposal.id).eq("version", proposal.version + 1).select().single(); dbError(saved.error);
      return { proposal: saved.data as CodeProposal, build_status: "QUEUED", preview_url: null };
    } catch (error) {
      await this.db.from("code_proposals").update({ state: "draft" }).eq("id", proposal.id).eq("version", proposal.version + 1);
      throw error;
    }
  }
  async preview(id: string) {
    const proposal = await this.get(id);
    if (!proposal.commit) return { proposal, build_status: "NOT_STARTED", preview_url: null };
    const deployment = await this.providers.preview(proposal.commit, proposal.branch);
    if (!deployment) return { proposal, build_status: "QUEUED", preview_url: null };
    if (!deployment.url || !/^[a-z0-9-]+\.vercel\.app$/.test(deployment.url)) throw new ApiError(502, "URL preview inatteso.");
    const result = { proposal, deployment_id: deployment.id, commit: proposal.commit, build_status: deployment.readyState, preview_url: `https://${deployment.url}/${proposal.slug}`, protected: true, logs: ["ERROR", "CANCELED"].includes(deployment.readyState) ? await this.providers.logs(deployment.id) : null };
    if (proposal.state === "verifying") {
      const run = await this.providers.verification(id, proposal.commit, deployment.id);
      if (run?.state === "completed" && run.conclusion === "success") {
        const saved = await this.db.from("code_proposals").update({ state: "verified", verified_commit: proposal.commit, verified_at: new Date().toISOString(), verification_run: run.id, deployment_id: deployment.id }).eq("id", id).eq("version", proposal.version).eq("commit", proposal.commit).eq("state", "verifying").select().maybeSingle(); dbError(saved.error);
        if (saved.data) result.proposal = saved.data as CodeProposal;
      }
      return { ...result, verification: run };
    }
    return result;
  }
  async verify(id: string, commit: string) {
    const proposal = await this.get(id);
    if (proposal.commit !== commit || !["prepared", "verified"].includes(proposal.state) || await this.providers.head(proposal.branch) !== commit) throw new ApiError(409, "Revisione non corrente: prepara una nuova anteprima.");
    const deployment = await this.providers.preview(commit, proposal.branch);
    if (!deployment || deployment.readyState !== "READY") throw new ApiError(409, "La build della revisione deve essere READY prima della verifica.");
    await this.providers.dispatch(id, commit, proposal.slug, deployment.id);
    const result = await this.db.from("code_proposals").update({ state: "verifying", verified_commit: null, verified_at: null, deployment_id: deployment.id }).eq("id", id).eq("version", proposal.version).eq("commit", commit).select().maybeSingle(); dbError(result.error);
    if (!result.data) throw new ApiError(409, "Proposta modificata durante la richiesta.");
    return this.preview(id);
  }
  async publish(id: string, commit: string) {
    let proposal = await this.get(id);
    if (proposal.commit !== commit || proposal.verified_commit !== commit) throw new ApiError(409, "La revisione richiesta non ha un’anteprima verificata. Esegui una nuova verifica.");
    if (proposal.state === "verified") {
      if (await this.providers.head(proposal.branch) !== commit || await this.providers.head("main") !== proposal.base_commit) throw new ApiError(409, "Il branch o main sono cambiati dopo la preparazione. Prepara e verifica una nuova revisione.");
      const preview = await this.providers.preview(commit, proposal.branch);
      const run = preview && await this.providers.verification(id, commit, preview.id);
      if (!preview || preview.readyState !== "READY" || !run || run.id !== proposal.verification_run || run.conclusion !== "success") throw new ApiError(409, "La verifica non è più valida per questa build.");
      const locked = await this.db.from("code_proposals").update({ state: "publishing" }).eq("id", id).eq("version", proposal.version).eq("state", "verified").select().maybeSingle(); dbError(locked.error);
      if (!locked.data) throw new ApiError(409, "Operazione concorrente: rileggi la proposta.");
      try { await this.providers.publish(commit); } catch (error) {
        if (await this.providers.head("main") !== commit) await this.db.from("code_proposals").update({ state: "verified" }).eq("id", id).eq("state", "publishing").eq("commit", commit);
        throw error;
      }
      proposal = locked.data as CodeProposal;
    }
    if (!["publishing", "published"].includes(proposal.state)) throw new ApiError(409, "Stato della proposta non pubblicabile.");
    const deployment = await this.providers.production(commit);
    if (!deployment || deployment.readyState !== "READY" || !await this.providers.publicReady(proposal.slug, proposal.digest!, commit)) return { proposal, build_status: deployment?.readyState || "QUEUED", public_url: null };
    const url = `https://app.flightpr.it/${proposal.slug}`;
    const result = await this.db.from("code_proposals").update({ state: "published", published_url: url }).eq("id", id).eq("commit", commit).select().single(); dbError(result.error);
    return { proposal: result.data, build_status: "READY", public_url: url };
  }
}

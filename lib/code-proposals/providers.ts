import { ApiError } from "@/lib/intranet/server";
export const PROPOSAL_REPOSITORY = "flight-pr/flight-pr";
export const PROPOSAL_PROJECT = "prj_zIaAud7og1m65zIkM3EsGfwDDTDI";
export const PROPOSAL_TEAM = "team_Jq6l7PIRw0vpoDOtRZ0AM4km";
export const PROPOSAL_WORKFLOW = "verify-code-proposal.yml";
export type Deployment = { id: string; url: string; readyState: string; target?: string | null; projectId?: string; meta?: Record<string, string>; gitSource?: { sha?: string; ref?: string }; };
export type GitFile = { path: string; content?: string; encoding?: "utf-8" | "base64"; sha?: null };
export interface ProposalProviders {
  main(): Promise<{ sha: string; tree: string; paths: string[] }>;
  read(path: string, ref: string): Promise<string | null>;
  commit(base: string, tree: string, branch: string, message: string, files: GitFile[]): Promise<string>;
  head(branch: string): Promise<string>;
  preview(sha: string, branch: string): Promise<Deployment | null>;
  logs(deployment: string): Promise<string>;
  dispatch(id: string, sha: string, slug: string, deployment: string): Promise<void>;
  verification(id: string, sha: string, deployment: string): Promise<{ id: number; state: string; conclusion: string | null; url: string } | null>;
  publish(sha: string): Promise<void>;
  production(sha: string): Promise<Deployment | null>;
  publicReady(slug: string, digest: string, sha: string): Promise<boolean>;
}
export function normalizeDeployment(value: Deployment & { uid?: string; state?: string; project?: { id?: string } }): Deployment {
  return { ...value, id: value.id || value.uid || "", readyState: value.readyState || value.state || "QUEUED", projectId: value.projectId || value.project?.id };
}
function scrub(text: string) {
  for (const [key, value] of Object.entries(process.env)) if (/secret|token|password|key/i.test(key) && value && value.length > 6) text = text.split(value).join("[redacted]");
  return text.replace(/(?:Bearer\s+|gh[pousr]_|github_pat_)[a-zA-Z0-9_\-.]+/g, "[redacted]").slice(-12000);
}
export class RemoteProposalProviders implements ProposalProviders {
  private async request<T>(provider: "github" | "vercel", route: string, method = "GET", body?: unknown): Promise<T> {
    const token = process.env[provider === "github" ? "PROPOSALS_GITHUB_TOKEN" : "PROPOSALS_VERCEL_TOKEN"];
    if (!token) throw new ApiError(503, `Configura ${provider === "github" ? "PROPOSALS_GITHUB_TOKEN" : "PROPOSALS_VERCEL_TOKEN"} lato server.`);
    const prefix = provider === "github" ? `https://api.github.com/repos/${PROPOSAL_REPOSITORY}` : "https://api.vercel.com";
    const url = new URL(`${prefix}${route}`);
    if (provider === "vercel") url.searchParams.set("teamId", PROPOSAL_TEAM);
    const response = await fetch(url, { method, redirect: "error", signal: AbortSignal.timeout(15000), cache: "no-store", headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json", ...(provider === "github" && { "X-GitHub-Api-Version": "2026-03-10" }) }, ...(body !== undefined && { body: JSON.stringify(body) }) });
    if (!response.ok) throw new ApiError(response.status === 404 ? 503 : 502, `${provider}: ${method} ${url.pathname} ha restituito ${response.status}. Verifica credenziali e configurazione del progetto.`);
    return (response.status === 204 ? undefined : await response.json()) as T;
  }
  async head(branch: string) { return (await this.request<{ object: { sha: string } }>("github", `/git/ref/heads/${branch}`)).object.sha; }
  async main() {
    const repo = await this.request<{ full_name: string; default_branch: string; id: number }>("github", "");
    if (repo.full_name !== PROPOSAL_REPOSITORY || repo.default_branch !== "main") throw new ApiError(503, "Repository o branch predefinito inatteso.");
    const project = await this.request<{ id: string; link?: { repoId?: number; type?: string }; ssoProtection?: { deploymentType: string } }>("vercel", `/v9/projects/${PROPOSAL_PROJECT}`);
    if (project.id !== PROPOSAL_PROJECT || project.link?.type !== "github" || Number(project.link.repoId) !== repo.id) throw new ApiError(503, "La connessione GitHub–Vercel non corrisponde al repository Flight P.R.");
    if (!["all", "all_except_custom_domains", "prod_deployment_urls_and_all_previews"].includes(project.ssoProtection?.deploymentType || "")) throw new ApiError(503, "Le anteprime Vercel devono avere Deployment Protection attiva.");
    const sha = await this.head("main");
    const commit = await this.request<{ tree: { sha: string } }>("github", `/git/commits/${sha}`);
    const tree = await this.request<{ truncated: boolean; tree: { path: string }[] }>("github", `/git/trees/${commit.tree.sha}?recursive=1`);
    if (tree.truncated) throw new ApiError(503, "Albero repository incompleto: impossibile verificare le collisioni.");
    return { sha, tree: commit.tree.sha, paths: tree.tree.map((item) => item.path) };
  }
  async read(path: string, ref: string) {
    // Managed files are the only repository contents read through this surface.
    if (!["data/code-proposals.json", ".github/workflows/verify-code-proposal.yml"].includes(path)) throw new ApiError(400, "File di integrazione non consentito.");
    try { const file = await this.request<{ encoding: string; content: string }>("github", `/contents/${path}?ref=${encodeURIComponent(ref)}`); return Buffer.from(file.content, "base64").toString("utf8"); }
    catch (error) { if (error instanceof ApiError && error.message.includes("404")) return null; throw error; }
  }
  async commit(base: string, tree: string, branch: string, message: string, files: GitFile[]) {
    const changes: { path: string; mode: string; type: string; sha: string | null }[] = [];
    for (const file of files) {
      const blob = file.sha === null ? null : await this.request<{ sha: string }>("github", "/git/blobs", "POST", { content: file.content, encoding: file.encoding || "utf-8" });
      changes.push({ path: file.path, mode: "100644", type: "blob", sha: blob?.sha || null });
    }
    const nextTree = await this.request<{ sha: string }>("github", "/git/trees", "POST", { base_tree: tree, tree: changes });
    const commit = await this.request<{ sha: string }>("github", "/git/commits", "POST", { tree: nextTree.sha, parents: [base], message });
    await this.request("github", "/git/refs", "POST", { ref: `refs/heads/${branch}`, sha: commit.sha });
    return commit.sha;
  }
  private async deployments(sha: string, branch: string, production: boolean) {
    const result = await this.request<{ deployments: Deployment[] }>("vercel", `/v6/deployments?projectId=${PROPOSAL_PROJECT}&sha=${sha}&branch=${encodeURIComponent(branch)}&limit=20`);
    return result.deployments.map(normalizeDeployment).find((d) => (d.target === "production") === production && (d.meta?.githubCommitRef || d.gitSource?.ref) === branch && (d.meta?.githubCommitSha || d.gitSource?.sha) === sha) || null;
  }
  preview(sha: string, branch: string) { return this.deployments(sha, branch, false); }
  production(sha: string) { return this.deployments(sha, "main", true); }
  async logs(id: string) {
    const data = await this.request<{ text?: string; payload?: { text?: string } }[]>("vercel", `/v3/deployments/${encodeURIComponent(id)}/events?builds=1&direction=backward&limit=80`);
    return scrub(data.map((event) => event.text || event.payload?.text || "").join("\n"));
  }
  async dispatch(id: string, sha: string, slug: string, deployment: string) {
    if (!await this.read(`.github/workflows/${PROPOSAL_WORKFLOW}`, "main")) throw new ApiError(503, "Integra prima verify-code-proposal.yml nel branch main e configura i suoi secret GitHub Actions.");
    await this.request("github", `/actions/workflows/${PROPOSAL_WORKFLOW}/dispatches`, "POST", { ref: "main", inputs: { proposal_id: id, commit: sha, slug, deployment_id: deployment } });
  }
  async verification(id: string, sha: string, deployment: string) {
    const data = await this.request<{ workflow_runs: { id: number; display_title: string; status: string; conclusion: string | null; html_url: string; event: string; path: string; head_branch: string }[] }>("github", `/actions/workflows/${PROPOSAL_WORKFLOW}/runs?event=workflow_dispatch&per_page=100`);
    const run = data.workflow_runs.find((run) => run.display_title === `proposal:${id}:${sha}:${deployment}` && run.event === "workflow_dispatch" && run.head_branch === "main" && run.path.split("@")[0] === `.github/workflows/${PROPOSAL_WORKFLOW}`);
    return run ? { id: run.id, state: run.status, conclusion: run.conclusion, url: run.html_url } : null;
  }
  async publish(sha: string) { await this.request("github", "/git/refs/heads/main", "PATCH", { sha, force: false }); }
  async publicReady(slug: string, digest: string, sha: string) {
    const deployment = normalizeDeployment(await this.request<Deployment>("vercel", "/v13/deployments/app.flightpr.it"));
    if (deployment.projectId !== PROPOSAL_PROJECT || (deployment.meta?.githubCommitSha || deployment.gitSource?.sha) !== sha || deployment.readyState !== "READY") return false;
    const response = await fetch(`https://app.flightpr.it/${slug}`, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(10000) });
    const html = await response.text();
    return response.status === 200 && html.includes(`data-flight-proposal="${slug}"`) && html.includes(`data-proposal-digest="${digest}"`) && /noindex.*nofollow/.test(html);
  }
}

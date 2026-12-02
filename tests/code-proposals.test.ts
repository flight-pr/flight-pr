import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { validatePackage, integrationFiles } from "../lib/code-proposals/package";
import { CodeProposalService } from "../lib/code-proposals/service";
import { RemoteProposalProviders, normalizeDeployment, type ProposalProviders, type Deployment } from "../lib/code-proposals/providers";
import { parseScopes } from "../lib/mcp/config";
import { domainRoute } from "../lib/domain-routing";
import robots from "../app/robots";
import { codeProposals } from "../lib/code-proposals/registry";

const source = { path: "page.tsx", content: '"use client"; import "./own.css"; export default function Page(){return <main><a href="#visit">Visita</a><section id="visit">Demo</section></main>}', encoding: "utf8" as const };
const files = [source, { path: "own.css", content: "main{color:#123}", encoding: "utf8" as const }];
const sha = "a".repeat(40), base = "b".repeat(40);
function fixture() {
  const rows: Record<string, Record<string, unknown>[]> = { code_proposals: [], landing_pages: [], site_pages: [], code_proposal_assets: [] };
  const db = { from(table: string) {
    let mode = "read", values: Record<string, unknown> = {}; const filters: [string, unknown][] = [];
    const query = { select() { return query; }, eq(k: string, v: unknown) { filters.push([k,v]); return query; }, insert(v: Record<string, unknown>) { mode="insert"; values=v; return query; }, update(v: Record<string, unknown>) { mode="update"; values=v; return query; }, async maybeSingle() { return query.single(); }, async single() {
      if(mode === "insert") { const row = { id: randomUUID(), ...values }; rows[table].push(row); return { data: { ...row }, error: null }; }
      const row = rows[table].find(r=>filters.every(([k,v])=>r[k]===v)); if(row && mode === "update") Object.assign(row, values);
      return { data: row ? { ...row } : null, error: null };
    }, then(resolve: (v: unknown)=>unknown) { return query.single().then(resolve); } }; return query;
  } } as unknown as SupabaseClient;
  let main = base, branchHead=sha, build="READY", verified=false, publicReady=false, published=0; const paths: string[]=[];
  const deployment: Deployment = { id: "dpl_test", url: "example-preview.vercel.app", readyState: build };
  const providers: ProposalProviders = {
    main: async()=>({sha:main,tree:"tree",paths}), read:async()=>"[]", head:async(branch)=>branch==="main"?main:branchHead,
    commit:async(_base,_tree,_branch,_message,changes)=>{assert(changes.every(f=> f.path.startsWith('app/_proposals/villa-test/') || ['data/code-proposals.json','app/code-proposals.generated.tsx'].includes(f.path))); return sha;},
    preview:async()=>({...deployment,readyState:build}), logs:async()=>"Type error: incorrect prop", dispatch:async()=>{verified=true;}, verification:async()=>verified?{id:17,state:"completed",conclusion:"success",url:"https://github.com/actions/runs/17"}:null,
    publish:async()=>{published++;main=sha;}, production:async()=>({...deployment,readyState:build}), publicReady:async()=>publicReady,
  };
  return { rows, providers, service:new CodeProposalService(db,randomUUID(),providers), setBuild:(v:string)=>{build=v;}, setMain:(v:string)=>{main=v;}, setHead:(v:string)=>{branchHead=v;}, setPublic:()=>{publicReady=true;}, paths, published:()=>published };
}
async function prepared(f = fixture()) { const proposal=await f.service.create({slug:"villa-test",title:"Villa"}); const result=await f.service.prepare({id:proposal.id,expected_version:1,files}); return {f,proposal:result.proposal}; }

test("package accepts dedicated components/styles and writes only owned paths",()=>{
 const packet=validatePackage("villa-test",files); assert.equal(packet.files.length,2); assert.match(packet.digest,/^[a-f0-9]{64}$/);
 assert.equal(packet.files[0].path,"app/_proposals/villa-test/page.tsx");
 const managed=integrationFiles([{slug:"villa-test",title:"Villa",id:randomUUID(),digest:packet.digest}]); assert.equal(managed.length,2); assert.match(managed[1].content,/ssr: false/);
});
test("package rejects traversal, configs, foreign imports, server code, active HTML and disguised assets",()=>{
 for(const path of ["../page.tsx","../../next.config.ts","api/route.js","assets/a.svg","page.tsx/../../x.tsx"]){assert.throws(()=>validatePackage("villa-test",[{...source,path}]));}
 for(const content of ['import fs from "node:fs"; export default fs','import X from "../../outside"; export default X','"use server"; export default function P(){}','export default ()=> <iframe src="https://evil.test"/>','export default ()=> <div dangerouslySetInnerHTML={{__html:"x"}}/>','export default ()=>process.env.SECRET','export default ()=>import("node:fs")']) assert.throws(()=>validatePackage("villa-test",[{...source,content}]));
 assert.throws(()=>validatePackage("villa-test",[...files,{path:"assets/test.png",encoding:"base64",content:Buffer.from('<script/>').toString('base64')}]));
 assert.throws(()=>validatePackage("villa-test",[source,source]));
 assert.throws(()=>validatePackage("villa-test",[source,{...files[1],content:'@import "https://evil.test/a.css";'}]));
 assert.throws(()=>validatePackage("villa-test",[{...source,content:'x'.repeat(400001)}]));
});
test("slug collisions cover repository, CMS, landing archive and existing proposal",async()=>{
 for(const table of ["site_pages","landing_pages","code_proposals"]){const f=fixture();f.rows[table].push({id:randomUUID(),slug:"villa-test"});await assert.rejects(f.service.create({slug:"villa-test",title:"Villa"}),/Slug/);}
 const f=fixture(); f.paths.push("app/villa-test/page.tsx"); await assert.rejects(f.service.create({slug:"villa-test",title:"Villa"}),/Slug/);
});
test("dedicated OAuth family requires proposals:read and never inherits landing/CMS publication",()=>{
 assert.deepEqual(parseScopes("proposals:read proposals:write"),["proposals:read","proposals:write"]);
 assert.throws(()=>parseScopes("landings:read proposals:publish")); assert.throws(()=>parseScopes("proposals:publish"));
 assert(!parseScopes("proposals:read proposals:write").includes("proposals:publish"));
});
test("preview returns exact commit, protected route and readable build errors",async()=>{
 const {f,proposal}=await prepared(); f.setBuild("ERROR"); const preview=await f.service.preview(proposal.id);
 assert("commit" in preview); assert.equal(preview.commit,sha);assert.equal(preview.preview_url,"https://example-preview.vercel.app/villa-test");assert.equal(preview.protected,true);assert.match(preview.logs!,/Type error/);
 await assert.rejects(f.service.verify(proposal.id,sha),/READY/);
});
test("publication rejects unverified commits and changes after verification",async()=>{
 const {f,proposal}=await prepared(); await assert.rejects(f.service.publish(proposal.id,sha),/verificata/);
 await f.service.verify(proposal.id,sha); const preview=await f.service.preview(proposal.id);assert.equal(preview.proposal.state,"verified");
 await assert.rejects(f.service.publish(proposal.id,"c".repeat(40)),/verificata/);
 f.setHead("c".repeat(40)); await assert.rejects(f.service.publish(proposal.id,sha),/cambiati/);f.setHead(sha);
 f.setMain("d".repeat(40)); await assert.rejects(f.service.publish(proposal.id,sha),/cambiati/);assert.equal(f.published(),0);
});
test("publish preserves verified SHA and withholds URL until deployment AND public HTTP readiness",async()=>{
 const {f,proposal}=await prepared(); await f.service.verify(proposal.id,sha); await f.service.preview(proposal.id);
 const pending=await f.service.publish(proposal.id,sha); assert.equal(pending.public_url,null);assert.equal(f.published(),1);
 f.setPublic();const done=await f.service.publish(proposal.id,sha);assert.equal(done.public_url,"https://app.flightpr.it/villa-test");assert.equal(f.published(),1);
});
test("preparing a new revision clears verification and stale expected_version cannot write",async()=>{
 const {f,proposal}=await prepared(); await f.service.verify(proposal.id,sha); await f.service.preview(proposal.id);
 await assert.rejects(f.service.prepare({id:proposal.id,expected_version:1,files}),/modificata/);
 const next=await f.service.prepare({id:proposal.id,expected_version:2,files});assert.equal(next.proposal.verified_commit,null);assert.equal(next.proposal.state,"prepared");await assert.rejects(f.service.publish(proposal.id,sha),/verificata/);
});
test("registered proposals route on app and protected preview only, robots excludes every proposal",()=>{
 for(const {slug} of codeProposals){assert.equal(domainRoute('app.flightpr.it',`/${slug}`).kind,'next');assert.equal(domainRoute('build-preview.vercel.app',`/${slug}`).kind,'next');assert.equal(domainRoute('flightpr.it',`/${slug}`).kind,'deny');assert.equal(domainRoute('dash.flightpr.it',`/${slug}`).kind,'deny');assert((robots().rules as {disallow:string[]}).disallow.includes(`/${slug}`));}
 assert.equal(domainRoute('app.flightpr.it','/proposal-canvas/villa-test').kind,'next');
});

test("Vercel responses normalize uid/state and nested project identity", () => {
 const deployment=normalizeDeployment({uid:"dpl_example",state:"READY",url:"preview.vercel.app",project:{id:"project"}} as Deployment & {uid:string;state:string;project:{id:string}});
 assert.equal(deployment.id,"dpl_example");assert.equal(deployment.readyState,"READY");assert.equal(deployment.projectId,"project");
});

test("prepare cannot overwrite a concurrently started publication", async () => {
 const {f,proposal}=await prepared();await f.service.verify(proposal.id,sha);await f.service.preview(proposal.id);
 const original=f.providers.main;
 f.providers.main=async()=>{f.rows.code_proposals[0].state="publishing";return original();};
 await assert.rejects(f.service.prepare({id:proposal.id,expected_version:2,files}),/modificata/);
 assert.equal(f.rows.code_proposals[0].state,"publishing");
});
test("remote Vercel adapter selects only the matching preview branch and commit", async () => {
 const original=globalThis.fetch, token=process.env.PROPOSALS_VERCEL_TOKEN;process.env.PROPOSALS_VERCEL_TOKEN="fixture-only-token";
 globalThis.fetch=async input=>{
  const url=String(input);assert(url.includes("projectId=prj_zIaAud7og1m65zIkM3EsGfwDDTDI"));
  return Response.json({deployments:[
   {uid:"wrong-branch",state:"READY",meta:{githubCommitSha:sha,githubCommitRef:"another"}},
   {uid:"wrong-sha",state:"READY",meta:{githubCommitSha:base,githubCommitRef:"proposal/test"}},
   {uid:"production",state:"READY",target:"production",meta:{githubCommitSha:sha,githubCommitRef:"proposal/test"}},
   {uid:"correct",url:"preview.vercel.app",state:"READY",meta:{githubCommitSha:sha,githubCommitRef:"proposal/test"}}
  ]});
 };
 try { const result=await new RemoteProposalProviders().preview(sha,"proposal/test");assert.equal(result?.id,"correct");assert.equal(result?.readyState,"READY"); }
 finally {globalThis.fetch=original;if(token===undefined)delete process.env.PROPOSALS_VERCEL_TOKEN;else process.env.PROPOSALS_VERCEL_TOKEN=token;}
});

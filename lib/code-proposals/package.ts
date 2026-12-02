import { createHash } from "node:crypto";
import path from "node:path";
import ts from "typescript";
import postcss from "postcss";
import { proposalSlug, type ProposalFile } from "./schema";
import type { CodeProposalEntry } from "./registry";

const allowedModules = new Set(["react", "lucide-react", "framer-motion", "next/image"]);
const unsafeNames = new Set(["process", "require", "eval", "Function", "global", "globalThis", "__dirname", "__filename", "fetch", "XMLHttpRequest", "WebSocket", "Worker", "SharedWorker", "WebAssembly", "location", "sendBeacon", "serviceWorker", "RTCPeerConnection"]);
const unsafeMembers = new Set(["constructor", "__proto__", "prototype", "dangerouslySetInnerHTML"]);
function invalid(reason: string): never { throw new Error(`Pacchetto proposta non valido: ${reason}`); }
export function sha256(data: string | Uint8Array) { return createHash("sha256").update(data).digest("hex"); }
export function imageType(bytes: Uint8Array): string | null {
  const b = Buffer.from(bytes);
  if (b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return "image/png";
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return "image/jpeg";
  if (b.subarray(0,4).toString() === "RIFF" && b.subarray(8,12).toString() === "WEBP") return "image/webp";
  if (b.subarray(4,8).toString() === "ftyp" && /avif|avis/.test(b.subarray(8,32).toString())) return "image/avif";
  return null;
}
function checkImport(file: string, value: string, names: Set<string>) {
  if (allowedModules.has(value)) return;
  if (!value.startsWith("./") && !value.startsWith("../")) invalid(`${file}: import non consentito ${value}`);
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), value));
  if (resolved.startsWith("../") || resolved.startsWith("/")) invalid(`${file}: import fuori dalla proposta`);
  if (resolved === "assets.json") return;
  if (![resolved, `${resolved}.tsx`, `${resolved}.ts`, `${resolved}/index.tsx`].some((candidate) => names.has(candidate))) invalid(`${file}: import inesistente ${value}`);
}
function checkCode(file: string, content: string, names: Set<string>) {
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const diagnostics = (source as ts.SourceFile & { parseDiagnostics?: readonly ts.Diagnostic[] }).parseDiagnostics;
  if (diagnostics?.length) invalid(`${file}: sintassi TypeScript non valida`);
  let exported = false;
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier) {
        if (!ts.isStringLiteral(node.moduleSpecifier)) invalid(`${file}: import dinamico`);
        checkImport(file, node.moduleSpecifier.text, names);
      }
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) invalid(`${file}: import dinamico non consentito`);
    if (ts.isIdentifier(node) && unsafeNames.has(node.text)) invalid(`${file}: API ${node.text} non consentita`);
    if (ts.isIdentifier(node) && unsafeMembers.has(node.text)) invalid(`${file}: proprietà ${node.text} non consentita`);
    if (ts.isElementAccessExpression(node) && (!ts.isNumericLiteral(node.argumentExpression) && !ts.isStringLiteral(node.argumentExpression) || ts.isStringLiteral(node.argumentExpression) && unsafeMembers.has(node.argumentExpression.text))) invalid(`${file}: accesso dinamico non consentito`);
    if (ts.isStringLiteral(node) && unsafeMembers.has(node.text)) invalid(`${file}: proprietà riservata`);
    if (ts.isJsxAttribute(node) && ["srcDoc", "formAction", "action", "dangerouslySetInnerHTML"].includes(node.name.getText(source))) invalid(`${file}: attributo attivo non consentito`);
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (["script", "iframe", "object", "embed", "base", "meta", "link"].includes(node.tagName.getText(source).toLowerCase())) invalid(`${file}: elemento non consentito`);
    }
    if (ts.isExportAssignment(node) || ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) exported = true;
    if (ts.isStringLiteral(node) && ["use server", "server-only"].includes(node.text)) invalid(`${file}: codice server vietato`);
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (file === "page.tsx" && !exported) invalid("page.tsx deve esportare un componente default");
}
export function validatePackage(slug: string, files: ProposalFile[]) {
  proposalSlug.parse(slug);
  if (files.length > 60 || !files.length) invalid("numero di file");
  const names = new Set<string>(); let total = 0;
  const result: { relative: string; path: string; bytes: Buffer; encoding: "utf8" | "base64" }[] = [];
  for (const file of files) {
    if (!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:tsx?|css|webp|png|jpe?g|avif)$/.test(file.path) || file.path.includes("..") || file.path.includes("\\") || names.has(file.path)) invalid(`percorso duplicato o non consentito ${file.path}`);
    const asset = file.path.startsWith("assets/");
    if (asset !== /\.(?:webp|png|jpe?g|avif)$/.test(file.path)) invalid(`${file.path}: collocazione non consentita`);
    if (file.encoding === "base64" && !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(file.content)) invalid("base64 non canonico");
    const bytes = Buffer.from(file.content, file.encoding === "base64" ? "base64" : "utf8"); total += bytes.length;
    if (!bytes.length || bytes.length > 400000 || total > 700000) invalid("pacchetto inline troppo grande: usa l’upload multipart");
    if (asset && (file.encoding !== "base64" || !imageType(bytes))) invalid(`${file.path}: immagine non valida`);
    if (!asset && (file.encoding !== "utf8" || file.content.includes("\0"))) invalid(`${file.path}: sorgente non valido`);
    names.add(file.path);
    result.push({ relative: file.path, path: asset ? `public/media/proposals/${slug}/${file.path.slice(7)}` : `app/_proposals/${slug}/${file.path}`, bytes, encoding: file.encoding });
  }
  if (!names.has("page.tsx")) invalid("manca page.tsx");
  for (const file of files.filter((f) => !f.path.startsWith("assets/"))) {
    if (file.path.endsWith(".css")) {
      const css = file.content.replace(/\/\*[\s\S]*?\*\//g, "");
      postcss.parse(css);
      if (/\\|@import|@value|composes\s*:/i.test(css)) invalid(`${file.path}: import CSS non consentito`);
      for (const match of css.matchAll(/url\(\s*["']?([^)'"\s]+)["']?\s*\)/gi)) {
        if (!match[1].startsWith(`/media/proposals/${slug}/`) || match[1].includes("..") || match[1].includes("%")) invalid(`${file.path}: URL CSS fuori dagli asset della proposta`);
      }
    } else checkCode(file.path, file.content, names);
  }
  return { files: result, digest: sha256(result.map((f) => `${f.path}:${sha256(f.bytes)}`).sort().join("\n")) };
}
export function integrationFiles(entries: CodeProposalEntry[]) {
  const sorted = [...entries].sort((a,b) => a.slug.localeCompare(b.slug));
  for (const entry of sorted) proposalSlug.parse(entry.slug);
  const imports = sorted.map((entry) => `${JSON.stringify(entry.slug)}: dynamic(() => import(${JSON.stringify(`./_proposals/${entry.slug}/page`)}), { ssr: false }),`).join("\n");
  return [
    { path: "data/code-proposals.json", content: `${JSON.stringify(sorted, null, 2)}\n` },
    { path: "app/code-proposals.generated.tsx", content: `"use client";\nimport dynamic from "next/dynamic";\nimport type { ComponentType } from "react";\nexport const proposalComponents: Record<string, ComponentType> = {\n${imports}\n};\n` },
  ];
}

import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { albumSchema, albumSlug } from "../lib/portfolio/schema";
import { albumZipEntries, extractAlbumPhoto } from "../lib/portfolio/zip";
import { zipFixture } from "./support/zip-fixture.mjs";
import { albumEditorial } from "../lib/portfolio/editorial";
import { projects } from "../data/projects";
const draft = { title: "Test", slug: "album-test", occasion: "Matrimonio", images: [], cover: "", status: "draft", position: 0 };
test("albums validate publication, slug, photo count and duplicate photos", () => {
  assert.ok(albumSchema.safeParse(draft).success);
  assert.equal(albumSchema.safeParse({ ...draft, status: "published" }).success, false);
  const photo = { src: "/media/test.webp", alt: "Descrizione" };
  assert.ok(albumSchema.safeParse({ ...draft, images: [photo], cover: photo.src, status: "published" }).success);
  for (const change of [{ slug: "../path" }, { slug: "50-anniversario" }, { images: [photo, photo] }, { images: Array(301).fill(photo) }, { cover: "javascript:alert(1)" }, { cover: "/media/../secret.webp" }, { title: " " }, { position: -1 }]) assert.equal(albumSchema.safeParse({ ...draft, ...change }).success, false);
  assert.equal(albumSlug("L’album di Giùlia — 18 anni"), "l-album-di-giulia-18-anni");
});
test("album editorial fields remain backward compatible and reject oversized content", () => {
  const parsed = albumSchema.parse(draft);
  assert.equal(parsed.description, "");
  assert.equal(parsed.seo_title, "");
  assert.equal(parsed.seo_description, "");
  const copy = { description: "  Il racconto del progetto.  ", seo_title: "  Un progetto fotografico  ", seo_description: "  Una selezione fotografica del progetto.  " };
  const saved = albumSchema.parse({ ...draft, ...copy });
  assert.equal(saved.description, "Il racconto del progetto.");
  assert.equal(saved.seo_title, "Un progetto fotografico");
  assert.equal(saved.seo_description, "Una selezione fotografica del progetto.");
  for (const field of ["description", "seo_title", "seo_description"] as const) {
    const limit = field === "description" ? 6000 : field === "seo_title" ? 160 : 320;
    assert.equal(albumSchema.safeParse({ ...draft, [field]: "a".repeat(limit + 1) }).success, false);
  }
});
test("album copy uses saved editorial values and supplies distinct copy for the existing projects", () => {
  const custom = { ...projects[0], description: "Un incarico descritto dal team.", seo_title: "Il titolo approvato", seo_description: "Il riassunto approvato." };
  assert.deepEqual(albumEditorial(custom), { description: custom.description, seo_title: custom.seo_title, seo_description: custom.seo_description });
  const existing = projects.map(albumEditorial);
  assert.equal(new Set(existing.map((item) => item.description)).size, projects.length);
  assert.equal(new Set(existing.map((item) => item.seo_description)).size, projects.length);
  const newProject = { ...projects[0], slug: "nuovo-progetto", title: "Nuovo progetto", occasion: "Evento" };
  assert.match(albumEditorial(newProject).description, /Nuovo progetto/);
  assert.match(albumEditorial(newProject).seo_description, /evento/);
  const longProject = { ...newProject, title: "a".repeat(160), occasion: "b".repeat(120) };
  assert.ok(albumSchema.safeParse({ ...draft, ...albumEditorial(longProject) }).success);
});
test("ZIP imports nested photographs in natural order and ignores service files", async () => {
  const png = await sharp({ create: { width: 20, height: 10, channels: 3, background: "red" } }).png().toBuffer();
  const entries = await albumZipEntries(zipFixture([{ name: "foto/10.png", bytes: png }, { name: "foto/2.png", bytes: png }, { name: "__MACOSX/._2.png", bytes: png }, { name: "note.txt", bytes: "test" }]));
  assert.deepEqual(entries.map((entry) => entry.name), ["foto/2.png", "foto/10.png"]);
  const photo = await extractAlbumPhoto(entries[0]);
  assert.equal(photo.type, "image/png"); assert.deepEqual(Buffer.from(await photo.arrayBuffer()), png);
});
test("ZIP imports reject encryption, excessive dimensions, empty archives and malformed contents", async () => {
  await assert.rejects(albumZipEntries(zipFixture([{ name: "note.txt", bytes: "test" }])), /non contiene/);
  await assert.rejects(albumZipEntries(zipFixture([{ name: "photo.jpg", bytes: "test", size: 26 * 1024 * 1024 }])), /25 MB/);
  await assert.rejects(albumZipEntries(zipFixture([{ name: "photo.jpg", bytes: "test", encrypted: true }])), /password/);
  await assert.rejects(albumZipEntries(zipFixture(Array.from({ length: 301 }, (_, i) => ({ name: `${i}.jpg`, bytes: "test" })))), /300/);
  await assert.rejects(albumZipEntries(new Uint8Array([1, 2, 3])));
  const [entry] = await albumZipEntries(zipFixture([{ name: "photo.jpg", bytes: "This is longer than advertised", size: 3 }]));
  await assert.rejects(extractAlbumPhoto(entry));
});

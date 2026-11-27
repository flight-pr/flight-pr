import { unzipRaw, type ZipEntry } from "unzipit";
import { MAX_ALBUM_PHOTOS } from "./schema";

const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
export const MAX_ZIP_BYTES = 1024 * 1024 * 1024;
const types: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };
export async function albumZipEntries(source: File | Uint8Array) {
  if ((source instanceof Uint8Array ? source.byteLength : source.size) > MAX_ZIP_BYTES) throw new Error("Lo ZIP può pesare al massimo 1 GB.");
  const { entries } = await unzipRaw(source);
  const images = entries.filter((entry) => !entry.isDirectory && !entry.name.split("/").some((part) => part.startsWith("." ) || part === "__MACOSX") && types[entry.name.split(".").at(-1)!.toLowerCase()]);
  if (!images.length) throw new Error("Lo ZIP non contiene immagini JPG, PNG, WebP o AVIF.");
  if (images.length > MAX_ALBUM_PHOTOS) throw new Error(`Puoi caricare al massimo ${MAX_ALBUM_PHOTOS} foto per album.`);
  let total = 0;
  for (const entry of images) {
    if (entry.name.includes("\\") || entry.name.startsWith("/") || entry.name.split("/").includes("..")) throw new Error("Lo ZIP contiene percorsi non validi.");
    if (entry.encrypted) throw new Error("Gli ZIP protetti da password non sono supportati.");
    if (!Number.isSafeInteger(entry.size) || entry.size <= 0 || entry.size > MAX_PHOTO_BYTES) throw new Error(`${entry.name}: ogni foto può pesare al massimo 25 MB.`);
    total += entry.size;
    if (total > MAX_ZIP_BYTES) throw new Error("Le fotografie estratte possono pesare al massimo 1 GB complessivo.");
  }
  return images.sort((a, b) => a.name.localeCompare(b.name, "it", { numeric: true }));
}
export async function extractAlbumPhoto(entry: ZipEntry) {
  const reader = (await entry.stream()).getReader(); const chunks: Uint8Array<ArrayBuffer>[] = []; let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_PHOTO_BYTES || bytes > entry.size) throw new Error(`${entry.name}: dimensione estratta non valida.`);
      chunks.push(new Uint8Array(value));
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
  if (bytes !== entry.size) throw new Error(`${entry.name}: archivio incompleto.`);
  const name = entry.name.split("/").at(-1)!;
  return new File(chunks, name, { type: types[name.split(".").at(-1)!.toLowerCase()] });
}

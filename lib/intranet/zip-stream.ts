// Minimal streaming ZIP writer (store only, no compression).
// Classic format by default (best compatibility); ZIP64 when the archive exceeds 4 GB.
// Videos and photos are already compressed, so storing keeps CPU and memory flat:
// each file is piped through chunk by chunk and never held in memory.
// Above this total size (or file size) the archive must use ZIP64.
export const ZIP64_THRESHOLD = 4 * 1024 ** 3 - 64 * 1024 ** 2;

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  return table;
})();
function crcUpdate(crc: number, data: Uint8Array) { let c = crc; for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8); return c >>> 0; }

function dosDateTime(date: Date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = (Math.max(0, date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

export function uniqueEntryNames(names: string[]) {
  const seen = new Map<string, number>();
  return names.map((raw) => {
  // eslint-disable-next-line no-control-regex -- Reject or sanitize control characters in untrusted file names and URLs.
    const name = raw.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "file";
    const count = seen.get(name.toLowerCase()) ?? 0;
    seen.set(name.toLowerCase(), count + 1);
    if (!count) return name;
    const dot = name.lastIndexOf(".");
    return dot > 0 ? `${name.slice(0, dot)} (${count})${name.slice(dot)}` : `${name} (${count})`;
  });
}

export async function* zipStream(entries: { name: string; open: () => Promise<AsyncIterable<Uint8Array>> }[], zip64 = false): AsyncGenerator<Uint8Array> {
  const encoder = new TextEncoder();
  const { time, day } = dosDateTime(new Date());
  const central: Uint8Array[] = [];
  const FF32 = 0xffffffff;
  let offset = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    // ZIP64 local header carries an (empty) zip64 extra field so readers expect 8-byte descriptor sizes.
    const extraLen = zip64 ? 20 : 0;
    const header = new DataView(new ArrayBuffer(30));
    header.setUint32(0, 0x04034b50, true); header.setUint16(4, zip64 ? 45 : 20, true); header.setUint16(6, 0x0808, true);
    header.setUint16(8, 0, true); header.setUint16(10, time, true); header.setUint16(12, day, true);
    if (zip64) { header.setUint32(18, FF32, true); header.setUint32(22, FF32, true); }
    header.setUint16(26, name.length, true); header.setUint16(28, extraLen, true);
    const local = new Uint8Array(30 + name.length + extraLen);
    local.set(new Uint8Array(header.buffer)); local.set(name, 30);
    if (zip64) { const x = new DataView(local.buffer, 30 + name.length); x.setUint16(0, 1, true); x.setUint16(2, 16, true); }
    const localOffset = offset;
    yield local; offset += local.length;

    let crc = 0xffffffff; let size = 0;
    for await (const chunk of await entry.open()) {
      crc = crcUpdate(crc, chunk); size += chunk.length; offset += chunk.length;
      yield chunk;
    }
    crc = (crc ^ 0xffffffff) >>> 0;
    if (!zip64 && size > FF32) throw new Error("File troppo grande per l'archivio zip.");

    const descriptor = new DataView(new ArrayBuffer(zip64 ? 24 : 16));
    descriptor.setUint32(0, 0x08074b50, true); descriptor.setUint32(4, crc, true);
    if (zip64) { descriptor.setBigUint64(8, BigInt(size), true); descriptor.setBigUint64(16, BigInt(size), true); }
    else { descriptor.setUint32(8, size, true); descriptor.setUint32(12, size, true); }
    yield new Uint8Array(descriptor.buffer); offset += descriptor.byteLength;

    const dirExtra = zip64 ? 28 : 0;
    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true); dir.setUint16(4, zip64 ? 45 : 20, true); dir.setUint16(6, zip64 ? 45 : 20, true); dir.setUint16(8, 0x0808, true);
    dir.setUint16(10, 0, true); dir.setUint16(12, time, true); dir.setUint16(14, day, true);
    dir.setUint32(16, crc, true);
    if (zip64) { dir.setUint32(20, FF32, true); dir.setUint32(24, FF32, true); dir.setUint32(42, FF32, true); }
    else { dir.setUint32(20, size, true); dir.setUint32(24, size, true); dir.setUint32(42, localOffset, true); }
    dir.setUint16(28, name.length, true); dir.setUint16(30, dirExtra, true);
    const record = new Uint8Array(46 + name.length + dirExtra);
    record.set(new Uint8Array(dir.buffer)); record.set(name, 46);
    if (zip64) {
      const x = new DataView(record.buffer, 46 + name.length);
      x.setUint16(0, 1, true); x.setUint16(2, 24, true);
      x.setBigUint64(4, BigInt(size), true); x.setBigUint64(12, BigInt(size), true); x.setBigUint64(20, BigInt(localOffset), true);
    }
    central.push(record);
  }

  const centralStart = offset; let centralSize = 0;
  for (const record of central) { yield record; centralSize += record.length; }
  if (zip64) {
    const record64 = new DataView(new ArrayBuffer(56 + 20));
    record64.setUint32(0, 0x06064b50, true); record64.setBigUint64(4, BigInt(44), true);
    record64.setUint16(12, 45, true); record64.setUint16(14, 45, true);
    record64.setBigUint64(24, BigInt(central.length), true); record64.setBigUint64(32, BigInt(central.length), true);
    record64.setBigUint64(40, BigInt(centralSize), true); record64.setBigUint64(48, BigInt(centralStart), true);
    record64.setUint32(56, 0x07064b50, true); record64.setBigUint64(64, BigInt(centralStart + centralSize), true); record64.setUint32(72, 1, true);
    yield new Uint8Array(record64.buffer);
  } else if (offset + centralSize > FF32) throw new Error("Archivio zip troppo grande.");
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  if (zip64) { end.setUint16(8, 0xffff, true); end.setUint16(10, 0xffff, true); end.setUint32(12, FF32, true); end.setUint32(16, FF32, true); }
  else { end.setUint16(8, central.length, true); end.setUint16(10, central.length, true); end.setUint32(12, centralSize, true); end.setUint32(16, centralStart, true); }
  yield new Uint8Array(end.buffer);
}

import { GetObjectCommand } from "@aws-sdk/client-s3";
import { apiError, ApiError } from "@/lib/intranet/server";
import { bucket, publicTransfer, r2 } from "@/lib/intranet/r2";
import { uniqueEntryNames, ZIP64_THRESHOLD, zipStream } from "@/lib/intranet/zip-stream";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await context.params;
    const transfer = await publicTransfer(token);
    const files = transfer?.transfer_files.filter((f) => f.completed && f.key) ?? [];
    if (!transfer || !files.length) throw new ApiError(404, "Link scaduto, revocato o non disponibile.");
    const zip64 = files.reduce((sum, f) => sum + f.size, 0) > ZIP64_THRESHOLD;

    const names = uniqueEntryNames(files.map((f) => f.name));
    const client = r2();
    const iterator = zipStream(files.map((file, i) => ({
      name: names[i],
      open: async () => {
        const object = await client.send(new GetObjectCommand({ Bucket: bucket(), Key: file.key! }));
        if (!object.Body) throw new Error("File non disponibile.");
        return object.Body as unknown as AsyncIterable<Uint8Array>;
      },
    })), zip64)[Symbol.asyncIterator]();

    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        try { const { value, done } = await iterator.next(); if (done) controller.close(); else controller.enqueue(value); }
        catch (error) { controller.error(error); }
      },
      async cancel() { await iterator.return?.(undefined); },
    });

    const base = (transfer.title || "flight-transfer").replace(/[^a-zA-Z0-9._ -]/g, "_").trim().slice(0, 80) || "flight-transfer";
    const utf8 = encodeURIComponent(`${transfer.title || "flight-transfer"}.zip`).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
    return new Response(body, { headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${base}.zip"; filename*=UTF-8''${utf8}`,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    } });
  } catch (error) { return apiError(error); }
}

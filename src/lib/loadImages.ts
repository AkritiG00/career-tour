/** Fetches and decodes images, reporting progress from 0 to 1. Never reports a lower value than before. */
export async function loadImages(urls: string[], onProgress: (p: number) => void, signal: AbortSignal): Promise<ImageBitmap[]> {
  const responses = await Promise.all(
    urls.map(async (url) => {
      const res = await fetch(url, { signal });
      if (!res.ok || !res.body) throw new Error(`Could not load ${url} (${res.status})`);
      return res;
    }),
  );
  const sizes = responses.map((r) => (r.headers.get('Content-Encoding') ? 0 : Number(r.headers.get('Content-Length')) || 0));
  const byBytes = sizes.every((s) => s > 0);
  const total = sizes.reduce((a, b) => a + b, 0);
  let bytes = 0;
  let files = 0;
  let best = 0;
  const report = () => {
    best = Math.min(1, Math.max(best, byBytes ? bytes / total : files / urls.length));
    onProgress(best);
  };

  return Promise.all(
    responses.map(async (res) => {
      const reader = res.body!.getReader();
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        bytes += value.length;
        if (byBytes) report();
      }
      const bitmap = await createImageBitmap(new Blob(chunks, { type: 'image/webp' }));
      files += 1;
      report();
      return bitmap;
    }),
  );
}

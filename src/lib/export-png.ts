"use client";

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

async function imageUrlToDataUrl(
  url: string,
  cache: Map<string, string | null>
): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:")) return url;
  if (cache.has(url)) return cache.get(url) ?? null;

  const absoluteUrl = new URL(url, window.location.href).href;
  const attempts: RequestInit[] = [
    { mode: "cors", cache: "no-store" },
    { mode: "cors", cache: "reload" },
  ];

  for (const init of attempts) {
    try {
      const res = await fetch(absoluteUrl, init);
      if (!res.ok) continue;
      const blob = await res.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(blob);
      });
      if (dataUrl) {
        cache.set(url, dataUrl);
        return dataUrl;
      }
    } catch {
      // try next fetch mode
    }
  }

  cache.set(url, null);
  return null;
}

function inlineAllStyles(source: HTMLElement, target: HTMLElement) {
  const srcNodes = [source, ...Array.from(source.querySelectorAll<HTMLElement>("*"))];
  const dstNodes = [target, ...Array.from(target.querySelectorAll<HTMLElement>("*"))];
  for (let i = 0; i < srcNodes.length; i++) {
    const s = srcNodes[i];
    const d = dstNodes[i];
    if (!d) continue;
    const cs = window.getComputedStyle(s);
    const parts: string[] = [];
    for (let j = 0; j < cs.length; j++) {
      const prop = cs[j];
      const val = cs.getPropertyValue(prop);
      if (val) parts.push(`${prop}:${val}`);
    }
    d.setAttribute("style", parts.join(";"));
  }
}

export async function exportFlyerSheetsToPng(
  container: HTMLElement,
  filePrefix: string,
  onProgress?: (current: number, total: number) => void
): Promise<number> {
  const sheets = Array.from(container.querySelectorAll<HTMLElement>(".flyer-sheet"));
  if (sheets.length === 0) {
    throw new Error("No flyer pages found to export.");
  }

  const safeSlug =
    filePrefix
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "central-pet-flyer";

  const imageCache = new Map<string, string | null>();

  for (let idx = 0; idx < sheets.length; idx++) {
    onProgress?.(idx + 1, sheets.length);
    const sheet = sheets[idx];
    const rect = sheet.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));

    const clone = sheet.cloneNode(true) as HTMLElement;
    inlineAllStyles(sheet, clone);
    clone.style.margin = "0";
    clone.style.boxShadow = "none";
    clone.style.width = `${width}px`;
    clone.style.height = `${height}px`;

    // Inline every image; replace any unreachable external image with a transparent pixel
    // so a single CORS hiccup never taints the canvas and aborts the whole multi-page export.
    const imgs = Array.from(clone.querySelectorAll<HTMLImageElement>("img"));
    await Promise.all(
      imgs.map(async (img) => {
        const src = img.getAttribute("src") || "";
        const dataUrl = await imageUrlToDataUrl(src, imageCache);
        img.setAttribute("src", dataUrl || TRANSPARENT_PIXEL);
        img.removeAttribute("srcset");
        img.removeAttribute("crossorigin");
      })
    );

    const serialized = new XMLSerializer().serializeToString(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${serialized}</foreignObject></svg>`;
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);

    try {
      const renderedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("Could not render flyer SVG to image."));
        image.src = svgUrl;
      });

      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable.");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(renderedImg, 0, 0, width, height);

      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode PNG blob."))),
          "image/png"
        );
      });

      const downloadUrl = URL.createObjectURL(pngBlob);
      try {
        const link = document.createElement("a");
        link.download =
          sheets.length > 1 ? `${safeSlug}-page-${idx + 1}.png` : `${safeSlug}.png`;
        link.href = downloadUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } finally {
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
      }

      if (idx < sheets.length - 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    } catch (err) {
      console.error(`PNG export failed on page ${idx + 1}:`, err);
      throw err;
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  return sheets.length;
}

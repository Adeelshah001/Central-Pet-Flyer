"use client";

async function imageUrlToDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:")) return url;
  try {
    const absoluteUrl = new URL(url, window.location.href).href;
    const res = await fetch(absoluteUrl, { mode: "cors" });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("read failed"));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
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

    const imgs = Array.from(clone.querySelectorAll<HTMLImageElement>("img"));
    await Promise.all(
      imgs.map(async (img) => {
        const src = img.getAttribute("src") || "";
        const dataUrl = await imageUrlToDataUrl(src);
        if (dataUrl) {
          img.setAttribute("src", dataUrl);
          img.removeAttribute("srcset");
        }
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

      const pngDataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download =
        sheets.length > 1 ? `${safeSlug}-page-${idx + 1}.png` : `${safeSlug}.png`;
      link.href = pngDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (idx < sheets.length - 1) {
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  return sheets.length;
}

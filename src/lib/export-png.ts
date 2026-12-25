"use client";

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const VISUAL_CSS_PROPS = [
  "display",
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "z-index",
  "box-sizing",
  "width",
  "height",
  "min-width",
  "max-width",
  "min-height",
  "max-height",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "flex-direction",
  "flex-wrap",
  "flex-grow",
  "flex-shrink",
  "flex-basis",
  "align-items",
  "align-self",
  "align-content",
  "justify-content",
  "justify-items",
  "justify-self",
  "gap",
  "row-gap",
  "column-gap",
  "grid-template-columns",
  "grid-template-rows",
  "grid-column-start",
  "grid-column-end",
  "grid-row-start",
  "grid-row-end",
  "overflow",
  "overflow-x",
  "overflow-y",
  "background-color",
  "background-image",
  "background-size",
  "background-position",
  "background-repeat",
  "border-top-width",
  "border-right-width",
  "border-bottom-width",
  "border-left-width",
  "border-top-style",
  "border-right-style",
  "border-bottom-style",
  "border-left-style",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-right-radius",
  "border-bottom-left-radius",
  "box-shadow",
  "opacity",
  "color",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "font-variant-numeric",
  "line-height",
  "letter-spacing",
  "text-align",
  "text-transform",
  "text-decoration-line",
  "text-shadow",
  "white-space",
  "word-break",
  "overflow-wrap",
  "object-fit",
  "object-position",
  "mix-blend-mode",
  "transform",
  "transform-origin",
  "clip-path",
  "vertical-align",
  "list-style-type",
  "list-style-position",
];

const SVG_ROOT_PROPS = [
  "display",
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "width",
  "height",
  "flex-shrink",
  "opacity",
  "color",
  "fill",
  "stroke",
  "transform",
];

async function imageUrlToDataUrl(
  url: string,
  cache: Map<string, string | null>
): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:")) return url;
  if (cache.has(url)) return cache.get(url) ?? null;

  let absoluteUrl: string;
  try {
    absoluteUrl = new URL(url, window.location.href).href;
  } catch {
    cache.set(url, null);
    return null;
  }

  const attempts: RequestInit[] = [
    { mode: "cors", cache: "force-cache" },
    { mode: "cors", cache: "no-store" },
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

async function inlineBackgroundUrls(
  bgImage: string,
  cache: Map<string, string | null>
): Promise<string> {
  if (!bgImage || !bgImage.includes("url(")) return bgImage;
  const matches = Array.from(bgImage.matchAll(/url\(["']?([^"')]+)["']?\)/g));
  if (matches.length === 0) return bgImage;

  let result = bgImage;
  for (const m of matches) {
    const rawUrl = m[1];
    if (!rawUrl || rawUrl.startsWith("data:")) continue;
    const dataUrl = await imageUrlToDataUrl(rawUrl, cache);
    result = result.replace(m[0], dataUrl ? `url("${dataUrl}")` : "none");
  }
  return result;
}

async function inlineCompactStyles(
  source: HTMLElement,
  target: HTMLElement,
  imageCache: Map<string, string | null>
) {
  const srcNodes = [source, ...Array.from(source.querySelectorAll("*"))];
  const dstNodes = [target, ...Array.from(target.querySelectorAll("*"))];

  for (let i = 0; i < srcNodes.length; i++) {
    const s = srcNodes[i];
    const d = dstNodes[i];
    if (!d) continue;

    // Preserve native attributes on SVG children (<path>, <circle>, <g>, etc.)
    if (s instanceof SVGElement) {
      if (s.tagName.toLowerCase() === "svg") {
        const cs = window.getComputedStyle(s);
        const parts: string[] = [];
        for (const prop of SVG_ROOT_PROPS) {
          const val = cs.getPropertyValue(prop);
          if (val && val !== "none" && val !== "auto" && val !== "normal") {
            parts.push(`${prop}:${val}`);
          }
        }
        if (parts.length > 0) d.setAttribute("style", parts.join(";"));
      }
      continue;
    }

    const cs = window.getComputedStyle(s);
    const parts: string[] = [];
    for (const prop of VISUAL_CSS_PROPS) {
      let val = cs.getPropertyValue(prop);
      if (!val) continue;
      if (prop === "background-image" && val.includes("url(")) {
        val = await inlineBackgroundUrls(val, imageCache);
      }
      if (prop === "font-family") {
        val = val.replace(/"/g, "'");
      }
      parts.push(`${prop}:${val}`);
    }
    d.setAttribute("style", parts.join(";"));
    d.removeAttribute("class");
  }
}

function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(blobUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      // Fallback to encoded data URI if blob URL decoding fails
      const fallbackImg = new Image();
      fallbackImg.onload = () => resolve(fallbackImg);
      fallbackImg.onerror = () => reject(new Error("Could not render flyer SVG to image."));
      fallbackImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    };
    img.src = blobUrl;
  });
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
    await inlineCompactStyles(sheet, clone, imageCache);
    clone.style.margin = "0";
    clone.style.boxShadow = "none";
    clone.style.width = `${width}px`;
    clone.style.height = `${height}px`;

    // Inline every <img>; replace any unreachable external image with a transparent pixel
    // so a single CORS hiccup never taints the canvas and aborts the export.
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

    try {
      const renderedImg = await loadSvgImage(svg);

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
    }
  }

  return sheets.length;
}

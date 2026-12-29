"use client";

import { toPng } from "html-to-image";

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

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

    try {
      const dataUrl = await toPng(sheet, {
        width,
        height,
        pixelRatio: 2,
        backgroundColor: "#FFFFFF",
        cacheBust: true,
        imagePlaceholder: TRANSPARENT_PIXEL,
        style: {
          margin: "0",
          boxShadow: "none",
        },
      });

      const link = document.createElement("a");
      link.download =
        sheets.length > 1 ? `${safeSlug}-page-${idx + 1}.png` : `${safeSlug}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (idx < sheets.length - 1) {
        await new Promise((r) => setTimeout(r, 350));
      }
    } catch (err) {
      console.error(`PNG export failed on page ${idx + 1}:`, err);
      throw err;
    }
  }

  return sheets.length;
}

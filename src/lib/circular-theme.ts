export interface CircularTheme {
  id: string;
  pageBg: string;
  headerSurface: string;
  plaqueBorder: string;
  plaqueGlow: string;
  ribbonBg: string;
  ribbonText: string;
  pillBg: string;
  pillText: string;
  accentGold: string;
  cardBg: string;
  cardBorder: string;
  cardPriceColor: string;
  cardWasColor: string;
  sectionHeaderLeftBg: string;
  sectionHeaderRightBg: string;
  footerBg: string;
  footerAccent: string;
  motifColor: string;
  dividerColor: string;
}

type ThemeFamilyId =
  | "navy-royal"
  | "christmas"
  | "crimson-navy"
  | "forest-gold"
  | "charcoal-gold"
  | "burgundy-gold";

const SHARED_CARD_TOKENS = {
  headerSurface: "rgba(9, 14, 24, 0.90)",
  cardBg: "#FFFDF9",
  cardBorder: "1px solid rgba(255, 255, 255, 0.55)",
  cardPriceColor: "#0B1F3A",
  cardWasColor: "#4B5563",
  footerBg: "linear-gradient(180deg, #0B1F3A 0%, #050D1A 100%)",
  dividerColor:
    "linear-gradient(180deg, rgba(245,158,11,0.18) 0%, rgba(255,255,255,0.85) 50%, rgba(245,158,11,0.18) 100%)",
};

const THEME_FAMILIES: Record<ThemeFamilyId, CircularTheme> = {
  "navy-royal": {
    id: "navy-royal",
    ...SHARED_CARD_TOKENS,
    pageBg:
      "radial-gradient(ellipse 85% 45% at 50% 0%, #1565C0 0%, #0B1F3A 48%, #061224 100%)",
    plaqueBorder: "#F59E0B",
    plaqueGlow:
      "0 0 0 2px rgba(245,158,11,0.55), 0 8px 22px rgba(6,18,36,0.65)",
    ribbonBg: "linear-gradient(90deg, #B45309 0%, #F59E0B 50%, #FBBF24 100%)",
    ribbonText: "#0B1F3A",
    pillBg: "#C62828",
    pillText: "#FFFFFF",
    accentGold: "#FBBF24",
    sectionHeaderLeftBg: "linear-gradient(135deg, #1565C0 0%, #0B1F3A 100%)",
    sectionHeaderRightBg: "linear-gradient(135deg, #B45309 0%, #1E293B 100%)",
    footerAccent: "#FBBF24",
    motifColor: "#FBBF24",
  },
  christmas: {
    id: "christmas",
    ...SHARED_CARD_TOKENS,
    pageBg:
      "radial-gradient(ellipse 80% 42% at 50% 0%, #C62828 0%, #7F1D1D 38%, #0F2E1A 78%, #081A0E 100%)",
    plaqueBorder: "#F59E0B",
    plaqueGlow:
      "0 0 0 2px rgba(245,158,11,0.65), 0 8px 24px rgba(127,29,29,0.55)",
    ribbonBg: "linear-gradient(90deg, #991B1B 0%, #C62828 50%, #DC2626 100%)",
    ribbonText: "#FFFFFF",
    pillBg: "#C62828",
    pillText: "#FFFFFF",
    accentGold: "#FBBF24",
    sectionHeaderLeftBg: "linear-gradient(135deg, #C62828 0%, #7F1D1D 100%)",
    sectionHeaderRightBg: "linear-gradient(135deg, #2E7D32 0%, #0D3B1E 100%)",
    footerAccent: "#FBBF24",
    motifColor: "#FDE68A",
  },
  "crimson-navy": {
    id: "crimson-navy",
    ...SHARED_CARD_TOKENS,
    pageBg:
      "radial-gradient(ellipse 85% 42% at 50% 0%, #C62828 0%, #7F1D1D 34%, #0B1F3A 76%, #071426 100%)",
    plaqueBorder: "#F59E0B",
    plaqueGlow:
      "0 0 0 2px rgba(245,158,11,0.52), 0 8px 22px rgba(11,31,58,0.65)",
    ribbonBg: "linear-gradient(90deg, #991B1B 0%, #C62828 50%, #E11D48 100%)",
    ribbonText: "#FFFFFF",
    pillBg: "#C62828",
    pillText: "#FFFFFF",
    accentGold: "#FBBF24",
    sectionHeaderLeftBg: "linear-gradient(135deg, #C62828 0%, #881337 100%)",
    sectionHeaderRightBg: "linear-gradient(135deg, #1565C0 0%, #0B1F3A 100%)",
    footerAccent: "#FBBF24",
    motifColor: "#FBBF24",
  },
  "forest-gold": {
    id: "forest-gold",
    ...SHARED_CARD_TOKENS,
    pageBg:
      "radial-gradient(ellipse 85% 45% at 50% 0%, #2E7D32 0%, #14532D 45%, #072213 100%)",
    plaqueBorder: "#F59E0B",
    plaqueGlow:
      "0 0 0 2px rgba(245,158,11,0.6), 0 8px 22px rgba(7,34,19,0.7)",
    ribbonBg: "linear-gradient(90deg, #B45309 0%, #F59E0B 50%, #FBBF24 100%)",
    ribbonText: "#0B1F3A",
    pillBg: "#166534",
    pillText: "#FFFFFF",
    accentGold: "#FDE68A",
    sectionHeaderLeftBg: "linear-gradient(135deg, #2E7D32 0%, #0D3B1E 100%)",
    sectionHeaderRightBg: "linear-gradient(135deg, #B45309 0%, #14532D 100%)",
    footerAccent: "#FDE68A",
    motifColor: "#FDE68A",
  },
  "charcoal-gold": {
    id: "charcoal-gold",
    ...SHARED_CARD_TOKENS,
    pageBg:
      "radial-gradient(ellipse 85% 42% at 50% 0%, #C62828 0%, #3F1010 30%, #111827 65%, #05070B 100%)",
    plaqueBorder: "#F59E0B",
    plaqueGlow:
      "0 0 0 2px rgba(245,158,11,0.65), 0 8px 26px rgba(0,0,0,0.75)",
    ribbonBg: "linear-gradient(90deg, #991B1B 0%, #C62828 55%, #DC2626 100%)",
    ribbonText: "#FFFFFF",
    pillBg: "#C62828",
    pillText: "#FFFFFF",
    accentGold: "#FBBF24",
    sectionHeaderLeftBg: "linear-gradient(135deg, #C62828 0%, #450A0A 100%)",
    sectionHeaderRightBg: "linear-gradient(135deg, #B45309 0%, #1F2937 100%)",
    footerAccent: "#FBBF24",
    motifColor: "#FBBF24",
  },
  "burgundy-gold": {
    id: "burgundy-gold",
    ...SHARED_CARD_TOKENS,
    pageBg:
      "radial-gradient(ellipse 85% 44% at 50% 0%, #9F1239 0%, #4C0519 46%, #1C0A10 100%)",
    plaqueBorder: "#F59E0B",
    plaqueGlow:
      "0 0 0 2px rgba(245,158,11,0.55), 0 8px 22px rgba(28,10,16,0.75)",
    ribbonBg: "linear-gradient(90deg, #881337 0%, #BE123C 50%, #C62828 100%)",
    ribbonText: "#FFFFFF",
    pillBg: "#C62828",
    pillText: "#FFFFFF",
    accentGold: "#FBBF24",
    sectionHeaderLeftBg: "linear-gradient(135deg, #9F1239 0%, #4C0519 100%)",
    sectionHeaderRightBg: "linear-gradient(135deg, #B45309 0%, #27150A 100%)",
    footerAccent: "#FBBF24",
    motifColor: "#FDE68A",
  },
};

function resolveThemeFamily(
  presetId: string,
  eventMode: "preset" | "custom",
  wordArtStyleId?: string
): ThemeFamilyId {
  if (eventMode === "custom") {
    switch (wordArtStyleId) {
      case "mega-burst":
        return "crimson-navy";
      case "festive-gold":
      case "seasonal-nature":
        return "forest-gold";
      case "black-friday-strip":
        return "charcoal-gold";
      case "classic-blue":
      case "modern-pill":
      default:
        return "navy-royal";
    }
  }

  switch (presetId) {
    case "christmas":
      return "christmas";
    case "easter-spring":
    case "eid-al-fitr":
    case "eid-al-adha":
      return "forest-gold";
    case "black-friday":
    case "halloween":
      return "charcoal-gold";
    case "thanksgiving":
    case "valentines":
      return "burgundy-gold";
    case "canada-day":
    case "boxing-week":
    case "mega-sale":
    case "flash-sale":
    case "clearance":
      return "crimson-navy";
    case "new-years":
    case "family-day":
    case "victoria-day":
    case "civic-holiday":
    case "back-to-school":
    case "labour-day":
    case "cyber-monday":
    case "ramadan":
    case "anniversary":
    default:
      return "navy-royal";
  }
}

import type { CircularThemeId } from "./types";

export const CIRCULAR_THEME_OPTIONS: {
  id: CircularThemeId;
  label: string;
  swatch: string;
}[] = [
  { id: "auto", label: "Auto (Match Event)", swatch: "linear-gradient(135deg, #1565C0 0%, #C62828 100%)" },
  { id: "navy-royal", label: "Central Pet Navy", swatch: "linear-gradient(135deg, #1565C0 0%, #0B1F3A 100%)" },
  { id: "christmas", label: "Holiday Red & Green", swatch: "linear-gradient(135deg, #C62828 0%, #14532D 100%)" },
  { id: "crimson-navy", label: "Crimson & Navy", swatch: "linear-gradient(135deg, #C62828 0%, #0B1F3A 100%)" },
  { id: "forest-gold", label: "Forest & Gold", swatch: "linear-gradient(135deg, #2E7D32 0%, #072213 100%)" },
  { id: "charcoal-gold", label: "Charcoal & Gold", swatch: "linear-gradient(135deg, #C62828 0%, #111827 100%)" },
  { id: "burgundy-gold", label: "Burgundy & Gold", swatch: "linear-gradient(135deg, #9F1239 0%, #1C0A10 100%)" },
];

export function getCircularTheme(
  presetId: string,
  eventMode: "preset" | "custom",
  wordArtStyleId?: string,
  headerThemeId?: CircularThemeId
): CircularTheme {
  if (headerThemeId && headerThemeId !== "auto" && headerThemeId in THEME_FAMILIES) {
    return THEME_FAMILIES[headerThemeId as ThemeFamilyId];
  }

  const family = resolveThemeFamily(presetId, eventMode, wordArtStyleId);
  const base = THEME_FAMILIES[family];

  if (eventMode === "preset" && presetId === "halloween") {
    return {
      ...base,
      pageBg:
        "radial-gradient(ellipse 85% 42% at 50% 0%, #C2410C 0%, #431407 34%, #111827 68%, #05070B 100%)",
    };
  }
  return base;
}

/**
 * Clean retail price formatter: strips ".00" on whole dollars ($20) while keeping cents ($14.99).
 */
export function formatCircularPrice(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (Math.abs(safe - Math.round(safe)) < 0.005) {
    return `$${Math.round(safe)}`;
  }
  return `$${safe.toFixed(2)}`;
}

/**
 * Cleans leading dashes/bullets and, if a product title runs long for a flyer cell,
 * creates a logical, readable short title without ever chopping words or adding "...".
 */
export function formatFlyerTitle(
  rawTitle: string,
  options?: { spec?: string; maxChars?: number }
): string {
  return formatFlyerCardText(rawTitle, options?.spec, options?.maxChars).title;
}

/**
 * Formats a product's title + subtitle pair together for flyer cards:
 * 1. Strips leading dashes/bullets and fixes stray lowercase words like "underwater".
 * 2. Moves leading tags like "(Baby Handfed) Blue Quaker Parrot" into a clean subtitle.
 * 3. When a subtitle ALREADY exists, removes redundant bracketed info from the title
 *    (sizes, weights, "(Live Underwater Action)", "(Cat & Dog Formulas)", "(Cage Only)", etc.)
 *    and removes words in the subtitle that repeat the title (e.g. "(Cordless)", double "Foam",
 *    exact duplicate "Medium/Large").
 * 4. When NO subtitle exists, moves trailing dimension/tag brackets like "(21\"H X 5\"W)"
 *    onto the subtitle line for visual consistency across cards.
 * 5. Applies logical retail shortening if the title still exceeds maxChars — zero "..." cutoffs.
 */
export function formatFlyerCardText(
  rawTitle: string,
  rawSpec?: string,
  maxChars = 46
): { title: string; subtitle: string } {
  let title = (rawTitle || "")
    .replace(/^[\s\-–—•]+/, "")
    .replace(/¨/g, '"')
    .replace(/\s+/g, " ")
    .replace(/\bunderwater\b/g, "Underwater")
    .trim();

  let subtitle = (rawSpec || "")
    .replace(/¨/g, '"')
    .replace(/\s+/g, " ")
    .trim();

  if (subtitle.startsWith("(") && subtitle.endsWith(")")) {
    subtitle = subtitle.slice(1, -1).trim();
  }

  // 1. Move leading parenthetical tags like "(Baby Handfed) Blue Quaker Parrot" to subtitle
  const leadingParen = title.match(/^\(([^)]+)\)\s+(.+)$/);
  if (leadingParen) {
    const tag = leadingParen[1].trim();
    title = leadingParen[2].trim();
    if (!subtitle) {
      subtitle = tag;
    }
  }

  // 2. Handle parentheticals inside the title depending on whether a subtitle exists
  if (subtitle) {
    const subLower = subtitle.toLowerCase();
    title = title
      .replace(/\s*\(([^)]+)\)/g, (match, inner: string) => {
        const innerClean = inner.trim().toLowerCase();
        const isDuplicateSpec =
          innerClean.length >= 2 &&
          (subLower.includes(innerClean) ||
            innerClean.includes(subLower) ||
            // e.g. "(5 inch)" vs '125 mm (5")'
            (/^(\d+(?:\.\d+)?)\s*(?:inch|in)\b/.test(innerClean) &&
              subLower.includes(`${innerClean.match(/^(\d+(?:\.\d+)?)/)?.[1]}"`)));
        const isMeasurement =
          /\d/.test(innerClean) ||
          /\b(oz|ml|g|kg|lb|lbs|cm|mm|in|inch|gal|w|pack|pcs|ct)\b/i.test(innerClean);
        const isFillerTag =
          /\b(live underwater|underwater action|underwater movement|cage only|cat\s*&\s*dog|cat or dog|formulas?|spacious home)\b/i.test(
            innerClean
          );
        return isDuplicateSpec || isMeasurement || isFillerTag ? "" : match;
      })
      .replace(/\s+/g, " ")
      .replace(/[\s,\-–—]+$/, "")
      .trim();

    // 3. Deduplicate subtitle against the title
    const titleLower = title.toLowerCase();
    if (titleLower.includes(subLower)) {
      subtitle = "";
    } else {
      // Strip parentheticals in subtitle that repeat a word already in title (e.g. "Battery Powered (Cordless)")
      subtitle = subtitle
        .replace(/\s*\(([^)]+)\)/g, (match, inner: string) => {
          const innerClean = inner.trim().toLowerCase();
          return innerClean.length >= 3 && titleLower.includes(innerClean) ? "" : match;
        })
        .replace(/\s+/g, " ")
        .trim();

      // Avoid repeating "Foam" in "Aerosol Foam (Cat or Dog Formula)" when title already has "Foam"
      if (/\bfoam\b/i.test(title) && /^aerosol\s+foam\b/i.test(subtitle)) {
        subtitle = subtitle.replace(/^aerosol\s+foam\b/i, "Aerosol").trim();
      }

      // Tighten redundant metric conversion in cage/product dimension subtitles so sizes fit cleanly
      // e.g. '30" L x 22" W x 53" H (76 x 56 x 135 cm)' -> '30" L x 22" W x 53" H'
      subtitle = subtitle
        .replace(
          /(\d+(?:\.\d+)?["']?\s*(?:L|W|H)?\s*[x×]\s*\d+(?:\.\d+)?[^()]*)\s*\(\s*\d+[^)]*(?:cm|mm)\s*\)/i,
          "$1"
        )
        .replace(/\s+/g, " ")
        .trim();

      // Drop comma-separated tokens that already appear as a word in the title
      // (e.g. "25W, Standard Base, 1 Bulb" when title has "25W"; "Large, 3-Pack" when title has "Large")
      const parts = subtitle.split(",").map((p) => p.trim()).filter(Boolean);
      if (parts.length > 1) {
        const filtered = parts.filter((part) => {
          const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return !new RegExp(`\\b${escaped}\\b`, "i").test(title);
        });
        if (filtered.length > 0) {
          subtitle = filtered.join(", ");
        }
      }
    }
  } else {
    // Strip redundant mid-title unit conversions like "30g (1oz) tin" -> "30g tin"
    title = title
      .replace(/(\b\d+(?:\.\d+)?\s*(?:g|kg|ml|l|oz|lb|lbs|cm|mm|in)\b)\s*\(([^)]*\d[^)]*)\)/gi, "$1")
      .replace(/\s+/g, " ")
      .trim();

    // No subtitle available: move trailing size/dimension/tag parenthetical onto subtitle line
    const trailingParen = title.match(/^(.+?)\s*\(([^)]+)\)$/);
    if (trailingParen) {
      const base = trailingParen[1].trim();
      const inner = trailingParen[2].trim();
      if (base.length >= 3 && inner.length <= 36) {
        title = base;
        subtitle = inner;
      }
    }
  }

  // 4. Logical retail shortenings if the title still runs long (never chop words or add "...")
  if (title.length > maxChars) {
    const rules: [RegExp, string][] = [
      [/\s+and\s+/gi, " & "],
      [/\bpieces\b/gi, "pcs"],
      [/\bounces\b/gi, "oz"],
      [/\bgallons?\b/gi, "Gal"],
      [/\bAquarium Maintenance System\b/gi, "Aquarium System"],
      [/\bMaintenance System\b/gi, "System"],
      [/\bUVB\s+Fluorescent\s+Lamp\b/gi, "UVB Lamp"],
      [/\bFluorescent\s+Lamp\b/gi, "Lamp"],
      [/\bReplacement\s+/gi, ""],
      [/\bFormula\s+/gi, ""],
      [/\bDecorative\s+/gi, ""],
      [/\bAutomatic\s+/gi, "Auto "],
      [/\bTemperature\b/gi, "Temp."],
      [/\s+tin$/i, ""],
    ];

    for (const [pattern, replacement] of rules) {
      if (title.length <= maxChars) break;
      title = title
        .replace(pattern, replacement)
        .replace(/\s+/g, " ")
        .replace(/,\s*,/g, ",")
        .replace(/[\s,\-–—]+$/, "")
        .trim();
    }
  }

  return { title, subtitle };
}

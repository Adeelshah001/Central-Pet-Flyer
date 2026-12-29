"use client";

import { calcItemPricing } from "@/lib/catalog";
import {
  formatCircularPrice,
  formatFlyerCardText,
  getCircularTheme,
  type CircularTheme,
} from "@/lib/circular-theme";
import {
  CATEGORY_ICONS,
  EVENT_PRESETS,
  STORE_INFO,
  STORE_LOGOS,
} from "@/lib/events-and-assets";
import type { FlyerDocument, FlyerItem } from "@/lib/types";

/**
 * Splits items evenly across the minimum number of pages so multi-page flyers
 * never leave 2 lonely orphan cards on a mostly blank Page 2 (e.g., 30 items
 * across a 28-item layout becomes 15 + 15 instead of 28 + 2).
 */
function balancePages<T>(items: T[], maxPerPage: number): T[][] {
  if (items.length === 0) return [[]];
  const pageCount = Math.ceil(items.length / maxPerPage);
  const baseSize = Math.ceil(items.length / pageCount);
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += baseSize) {
    pages.push(items.slice(i, i + baseSize));
  }
  return pages;
}



function getResponsiveTitleSize(
  titleLen: number,
  density: "cover" | "compact" | "split" | "square",
  wide: boolean,
  spacious: boolean,
  stacked: boolean
): string {
  if (wide || isSquareDensity(density)) {
    if (titleLen > 52) return "text-[10.8px] leading-[1.13]";
    if (titleLen > 36) return "text-[11.8px] leading-[1.15]";
    return "text-[12.5px] leading-[1.16]";
  }
  if (stacked) {
    if (titleLen > 50) return "text-[9.5px] leading-[1.13]";
    if (titleLen > 34) return "text-[10.2px] leading-[1.14]";
    return "text-[11px] leading-[1.15]";
  }
  if (spacious) {
    if (titleLen > 50) return "text-[9.5px] leading-[1.13]";
    if (titleLen > 34) return "text-[10.2px] leading-[1.14]";
    return "text-[11px] leading-[1.16]";
  }
  if (density === "compact") {
    if (titleLen > 46) return "text-[8.5px] leading-[1.11]";
    if (titleLen > 32) return "text-[9px] leading-[1.13]";
    return "text-[9.6px] leading-[1.14]";
  }
  // cover & split horizontal
  if (titleLen > 46) return "text-[8.8px] leading-[1.12]";
  if (titleLen > 32) return "text-[9.3px] leading-[1.14]";
  return "text-[10px] leading-[1.15]";
}

function isSquareDensity(d: "cover" | "compact" | "split" | "square"): boolean {
  return d === "square";
}

function CircularBackdropMotifs({ theme }: { theme: CircularTheme }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
      viewBox="0 0 816 1056"
    >
      <circle cx="88" cy="72" r="46" fill={theme.motifColor} opacity="0.11" />
      <circle cx="740" cy="84" r="54" fill={theme.motifColor} opacity="0.10" />
      <circle cx="170" cy="148" r="18" fill="#FFFFFF" opacity="0.10" />
      <circle cx="655" cy="142" r="22" fill={theme.motifColor} opacity="0.12" />
      <circle cx="48" cy="480" r="34" fill={theme.motifColor} opacity="0.06" />
      <circle cx="776" cy="560" r="40" fill={theme.motifColor} opacity="0.06" />
      <circle cx="110" cy="960" r="44" fill={theme.motifColor} opacity="0.08" />
      <circle cx="715" cy="940" r="48" fill={theme.motifColor} opacity="0.09" />

      <path
        d="M115 36 L119 46 L129 50 L119 54 L115 64 L111 54 L101 50 L111 46 Z"
        fill={theme.motifColor}
        opacity="0.45"
      />
      <path
        d="M702 32 L705 40 L713 43 L705 46 L702 54 L699 46 L691 43 L699 40 Z"
        fill="#FFFFFF"
        opacity="0.42"
      />
      <path
        d="M64 118 L66 124 L72 126 L66 128 L64 134 L62 128 L56 126 L62 124 Z"
        fill="#FFFFFF"
        opacity="0.35"
      />
      <path
        d="M754 126 L757 134 L765 137 L757 140 L754 148 L751 140 L743 137 L751 134 Z"
        fill={theme.motifColor}
        opacity="0.40"
      />

      <g fill="#FFFFFF" opacity="0.06" transform="translate(26, 26) rotate(-18) scale(0.9)">
        <ellipse cx="26" cy="36" rx="14" ry="11" />
        <circle cx="10" cy="18" r="6" />
        <circle cx="21" cy="11" r="6" />
        <circle cx="33" cy="12" r="6" />
        <circle cx="43" cy="20" r="5.5" />
      </g>
      <g fill="#FFFFFF" opacity="0.06" transform="translate(736, 30) rotate(18) scale(0.9)">
        <ellipse cx="26" cy="36" rx="14" ry="11" />
        <circle cx="10" cy="18" r="6" />
        <circle cx="21" cy="11" r="6" />
        <circle cx="33" cy="12" r="6" />
        <circle cx="43" cy="20" r="5.5" />
      </g>
    </svg>
  );
}

function CircularProductCard({
  item,
  theme,
  density,
  showSavingsPercent = false,
  wide = false,
  spacious = false,
  stacked = false,
}: {
  item: FlyerItem;
  theme: CircularTheme;
  density: "cover" | "compact" | "split" | "square";
  showSavingsPercent?: boolean;
  wide?: boolean;
  spacious?: boolean;
  stacked?: boolean;
}) {
  const { reg, sale, hasDiscount, savings, percentOff } = calcItemPricing(
    item.regularPrice,
    item.salePrice
  );
  const displayPrice = sale > 0 ? sale : reg;
  const fallbackIcon = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Other;
  const isCompact = density === "compact" && !spacious;
  const isSquare = density === "square";
  const maxTitleChars = wide || isSquare ? 54 : stacked ? 48 : isCompact ? 42 : 46;
  const { title, subtitle: spec } = formatFlyerCardText(
    item.title,
    item.sizeOrSpec,
    maxTitleChars
  );
  const titleSizeClass = getResponsiveTitleSize(
    title.length,
    density,
    wide,
    spacious,
    stacked
  );

  const pillBgStyle =
    theme.pillBg === "#166534"
      ? "linear-gradient(180deg, #15803D 0%, #166534 100%)"
      : "linear-gradient(180deg, #DC2626 0%, #B91C1C 100%)";

  // VERTICAL STACKED CELL: For taller cells (e.g. Split Deals sparser side) — full-width text on top, clean image below, crisp price bar at bottom (zero "..." cut-off!)
  if (stacked && !wide) {
    return (
      <div
        className="flyer-card-avoid-break relative flex h-full w-full min-w-0 flex-col justify-between overflow-hidden rounded-[10px] px-[6px] py-[5px]"
        style={{
          background: "linear-gradient(180deg, #FFFFFF 0%, #FAF7F0 100%)",
          border: "1px solid rgba(255, 255, 255, 0.72)",
          boxShadow:
            "0 3px 7px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        }}
      >
        {/* Top: Full-width title & spec — zero truncation */}
        <div className="w-full min-w-0 text-left">
          <h3
            className={`w-full font-extrabold tracking-[-0.01em] text-[#0F172A] break-words ${titleSizeClass}`}
          >
            {title}
          </h3>
          {spec && (
            <div className="mt-[1.5px] text-[8.5px] font-semibold leading-[1.14] text-[#334155] break-words">
              {spec}
            </div>
          )}
        </div>

        {/* Middle: Clean studio-cutout image with breathing room */}
        <div className="relative my-[3px] flex min-h-0 flex-1 items-center justify-center overflow-hidden p-[3px]">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={title}
              crossOrigin="anonymous"
              className="h-full max-h-full w-full rounded-[5px] object-contain mix-blend-multiply"
            />
          ) : (
            <div className="flex h-full max-h-[84px] w-full flex-col items-center justify-center rounded-[7px] bg-[#F4EFE4] p-1.5 text-center">
              <img
                src={fallbackIcon}
                alt={item.category}
                crossOrigin="anonymous"
                className="h-9 w-9 object-contain"
              />
              <span className="mt-0.5 text-[7px] font-extrabold uppercase tracking-wider text-slate-500">
                {item.category}
              </span>
            </div>
          )}
        </div>

        {/* Bottom: Tight pricing & glossy savings pill */}
        <div className="flex w-full items-end justify-between gap-1 pt-[2px]">
          <div className="flex flex-col items-start leading-none">
            {hasDiscount && (
              <span
                className="text-[8.5px] font-semibold line-through tabular-nums"
                style={{ color: theme.cardWasColor }}
              >
                Was {formatCircularPrice(reg)}
              </span>
            )}
            <span
              className={`font-black tracking-[-0.035em] tabular-nums ${
                displayPrice >= 1000 ? "text-[15px]" : "text-[18.5px]"
              } leading-none`}
              style={{ color: theme.cardPriceColor }}
            >
              {formatCircularPrice(displayPrice)}
            </span>
          </div>

          {hasDiscount ? (
            <span
              className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[6px] py-[2.5px] text-[7.8px] font-extrabold leading-none tracking-tight tabular-nums shadow-xs"
              style={{ background: pillBgStyle, color: theme.pillText }}
            >
              {showSavingsPercent
                ? `Save ${formatCircularPrice(savings)} (${percentOff}%)`
                : `Save ${formatCircularPrice(savings)}`}
            </span>
          ) : (
            <span
              className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[6px] py-[2.5px] text-[7.5px] font-extrabold uppercase leading-none tracking-[0.03em]"
              style={{
                background: "linear-gradient(180deg, #1E3A5F 0%, #0B1F3A 100%)",
                color: "#FFFFFF",
              }}
            >
              In-Store Special
            </span>
          )}
        </div>
      </div>
    );
  }

  // HORIZONTAL SPLIT CELL: Compact inner padding + dynamic image width so full title & spec fit cleanly without "..."
  const imgWidthClass = wide
    ? "w-[44%]"
    : isSquare
      ? "w-[44%]"
      : title.length > 34
        ? "w-[38%]"
        : "w-[42%]";

  return (
    <div
      className="flyer-card-avoid-break relative flex h-full w-full min-w-0 overflow-hidden rounded-[10px] px-[4px] py-[3px]"
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #FAF7F0 100%)",
        border: "1px solid rgba(255, 255, 255, 0.72)",
        boxShadow:
          "0 3px 7px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
      }}
    >
      {/* Left: Seamless studio-cutout product image area with 4px breathing room */}
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden ${imgWidthClass}`}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={title}
            crossOrigin="anonymous"
            className="h-full w-full rounded-[5px] object-contain p-[4px] mix-blend-multiply"
          />
        ) : (
          <div className="flex h-full max-h-[82px] w-full flex-col items-center justify-center rounded-[6px] bg-[#F4EFE4] p-1 text-center">
            <img
              src={fallbackIcon}
              alt={item.category}
              crossOrigin="anonymous"
              className={isCompact ? "h-7 w-7 object-contain" : "h-9 w-9 object-contain"}
            />
            <span className="mt-0.5 text-[6.8px] font-extrabold uppercase tracking-wider text-slate-500">
              {item.category}
            </span>
          </div>
        )}
      </div>

      {/* Right: Clean editorial left-aligned product info — full text, ZERO "..." cut-off */}
      <div
        className={`flex min-w-0 flex-1 flex-col justify-center pl-[5px] text-left ${
          wide
            ? "gap-1 pr-2"
            : isSquare
              ? "gap-1.5 pr-1.5"
              : spacious
                ? "gap-1 pr-1"
                : isCompact
                  ? "gap-[2px] pr-[2px]"
                  : "gap-[3px] pr-[2px]"
        }`}
      >
        <div className="w-full min-w-0">
          <h3
            className={`w-full font-extrabold tracking-[-0.01em] text-[#0F172A] break-words ${titleSizeClass}`}
          >
            {title}
          </h3>
          {spec && (
            <div
              className={`mt-[1.5px] font-semibold leading-[1.12] text-[#334155] break-words ${
                wide || isSquare
                  ? "text-[9.8px]"
                  : spacious
                    ? "text-[9px]"
                    : isCompact
                      ? "text-[8px]"
                      : "text-[8.5px]"
              }`}
            >
              {spec}
            </div>
          )}
        </div>

        <div className="flex w-full flex-col items-start">
          {hasDiscount && (
            <span
              className={`font-semibold line-through tabular-nums ${
                wide || isSquare
                  ? "text-[10.5px] leading-tight"
                  : spacious
                    ? "text-[9.5px] leading-tight"
                    : isCompact
                      ? "text-[8px] leading-none"
                      : "text-[8.8px] leading-tight"
              }`}
              style={{ color: theme.cardWasColor }}
            >
              Was {formatCircularPrice(reg)}
            </span>
          )}

          <div
            className={`font-black tracking-[-0.035em] tabular-nums ${
              wide
                ? "text-[24px] leading-none"
                : isSquare
                  ? "text-[24px] leading-[1.02]"
                  : spacious
                    ? "text-[20px] leading-[1.02]"
                    : displayPrice >= 1000
                      ? "text-[14px] leading-[1.02]"
                      : isCompact
                        ? "text-[16.5px] leading-[1.02]"
                        : "text-[18.5px] leading-[1.02]"
            }`}
            style={{ color: theme.cardPriceColor }}
          >
            {formatCircularPrice(displayPrice)}
          </div>

          {hasDiscount ? (
            <span
              className={`mt-[2px] inline-flex max-w-full items-center justify-center whitespace-nowrap rounded-full font-extrabold tracking-tight tabular-nums shadow-xs ${
                wide || isSquare
                  ? "px-2.5 py-[3px] text-[10px] leading-none"
                  : spacious
                    ? "px-2 py-[2.5px] text-[9px] leading-none"
                    : showSavingsPercent
                      ? "px-[5px] py-[2px] text-[7.2px] leading-none"
                      : isCompact
                        ? "px-[6px] py-[2px] text-[7.8px] leading-none"
                        : "px-[7px] py-[2.5px] text-[8.2px] leading-none"
              }`}
              style={{ background: pillBgStyle, color: theme.pillText }}
            >
              {showSavingsPercent
                ? `Save ${formatCircularPrice(savings)} (${percentOff}%)`
                : `Save ${formatCircularPrice(savings)}`}
            </span>
          ) : (
            <span
              className={`mt-[2px] inline-flex items-center justify-center whitespace-nowrap rounded-full font-extrabold uppercase tracking-[0.04em] ${
                wide || isSquare
                  ? "px-2.5 py-[3px] text-[9px] leading-none"
                  : isCompact
                    ? "px-[6px] py-[2px] text-[7.2px] leading-none"
                    : "px-[7px] py-[2.5px] text-[7.8px] leading-none"
              }`}
              style={{
                background: "linear-gradient(180deg, #1E3A5F 0%, #0B1F3A 100%)",
                color: "#FFFFFF",
              }}
            >
              In-Store Special
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CornerEventStampTile({
  eventTitle,
  theme,
  spanCols = 1,
}: {
  eventTitle: string;
  theme: CircularTheme;
  spanCols?: number;
}) {
  const spanClass =
    spanCols >= 4
      ? "col-span-4"
      : spanCols === 3
        ? "col-span-3"
        : spanCols === 2
          ? "col-span-2"
          : "";

  return (
    <div
      className={`flyer-card-avoid-break flex h-full w-full min-w-0 flex-col items-center justify-center overflow-hidden rounded-[10px] bg-[#070B12] p-2 text-center shadow-inner ${spanClass}`}
      style={{ border: `2px solid ${theme.accentGold}` }}
    >
      <div
        className={`font-black uppercase italic leading-[0.98] tracking-tight text-white ${
          spanCols >= 2 ? "text-[18px]" : "text-[13.5px]"
        }`}
      >
        {eventTitle}
      </div>
      <div
        className="mt-1.5 -skew-x-12 rounded-xs px-3 py-0.5 text-[11px] font-black uppercase tracking-wider"
        style={{ backgroundColor: theme.accentGold, color: "#0B1F3A" }}
      >
        <span className="inline-block skew-x-12">DEALS</span>
      </div>
      <div className="mt-1 text-[8.5px] font-bold uppercase tracking-wider text-slate-300">
        {STORE_INFO.website} • <span className="whitespace-nowrap">{STORE_INFO.phone}</span>
      </div>
    </div>
  );
}

function SlimStoreFooter({
  promoNote,
  theme,
  pageIndex,
  totalPages,
}: {
  promoNote: string;
  theme: CircularTheme;
  pageIndex: number;
  totalPages: number;
}) {
  const cleanedNote = (promoNote || "Prices in CAD. While supplies last. E&OE.")
    .replace(/\s*\.?\s*Central Pet Inc\.?\s*$/i, "")
    .trim();

  return (
    <div
      className="relative z-10 flex items-center justify-between gap-3 px-3.5 py-1.5 text-[8.8px] leading-tight text-white"
      style={{ background: theme.footerBg }}
    >
      <span className="whitespace-nowrap font-extrabold">
        <span style={{ color: theme.footerAccent }}>CENTRAL PET INC.</span> • Agincourt (3850 Sheppard E) &amp; Eglinton (1921 Eglinton E) •{" "}
        <span style={{ color: theme.footerAccent }}>{STORE_INFO.phone}</span>
      </span>
      <span className="min-w-0 truncate font-semibold text-slate-300">
        {totalPages > 1 ? `Page ${pageIndex + 1}/${totalPages} • ` : ""}
        {cleanedNote || "Prices in CAD. While supplies last. E&OE."}
      </span>
    </div>
  );
}

function RichThreeColFooter({
  theme,
  promoNote,
  pageIndex,
  totalPages,
  compact = false,
}: {
  theme: CircularTheme;
  promoNote: string;
  pageIndex: number;
  totalPages: number;
  compact?: boolean;
}) {
  return (
    <div
      className="relative z-10 text-white"
      style={{ background: theme.footerBg }}
    >
      <div
        className={`grid grid-cols-3 items-center divide-x divide-white/20 px-3 ${
          compact ? "py-1.5" : "py-2"
        }`}
      >
        <div className="flex items-center justify-center gap-2 pr-2">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.pillBg }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
              <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-slate-300">
              Call Us At
            </div>
            <div
              className="whitespace-nowrap text-[13px] font-black tabular-nums"
              style={{ color: theme.footerAccent }}
            >
              {STORE_INFO.phone}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center px-2">
          <div className="text-[9px] font-extrabold uppercase tracking-wider text-slate-300">
            Shop Online &amp; In-Store
          </div>
          <div
            className="mt-0.5 rounded-full px-3.5 py-0.5 text-[12px] font-black uppercase tracking-wide text-white shadow"
            style={{ backgroundColor: theme.pillBg }}
          >
            {STORE_INFO.website}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center pl-2 text-center leading-tight">
          <div
            className="text-[10.5px] font-black uppercase tracking-wide"
            style={{ color: theme.footerAccent }}
          >
            2 Scarborough Locations
          </div>
          <div className="text-[9px] font-bold text-slate-200">
            In-Store &amp; Local Pickup • Mon–Sun
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/15 bg-black/35 px-3 py-0.5 text-[8.5px] text-slate-300">
        <span>
          {promoNote ||
            "Prices in CAD. While supplies last. Selection may vary by location. E&OE."}
        </span>
        {totalPages > 1 && (
          <span className="font-extrabold text-white whitespace-nowrap">
            Page {pageIndex + 1} / {totalPages}
          </span>
        )}
      </div>
    </div>
  );
}

function splitItemsForDualZone(items: FlyerItem[]): {
  leftTitleTop: string;
  leftTitleBottom: string;
  rightTitleTop: string;
  rightTitleBottom: string;
  leftItems: FlyerItem[];
  rightItems: FlyerItem[];
} {
  if (items.length <= 1) {
    return {
      leftTitleTop: "FEATURED",
      leftTitleBottom: "PET DEALS",
      rightTitleTop: "STORE",
      rightTitleBottom: "SPECIALS",
      leftItems: items,
      rightItems: [],
    };
  }

  const under20 = items.filter((i) => (i.salePrice > 0 ? i.salePrice : i.regularPrice) <= 20);
  const over20 = items.filter((i) => (i.salePrice > 0 ? i.salePrice : i.regularPrice) > 20);
  if (
    under20.length >= 4 &&
    over20.length >= 4 &&
    under20.length <= 14 &&
    over20.length <= 14 &&
    Math.abs(under20.length - over20.length) <= 4
  ) {
    return {
      leftTitleTop: "BEST DEALS",
      leftTitleBottom: "$20 & UNDER",
      rightTitleTop: "PET ESSENTIALS",
      rightTitleBottom: "& BIG SAVINGS",
      leftItems: under20,
      rightItems: over20,
    };
  }

  const byCat = new Map<string, FlyerItem[]>();
  for (const item of items) {
    const key = item.category || "Pet";
    const list = byCat.get(key) || [];
    list.push(item);
    byCat.set(key, list);
  }
  const sortedCats = Array.from(byCat.entries()).sort((a, b) => b[1].length - a[1].length);
  if (sortedCats.length >= 2) {
    const left: FlyerItem[] = [];
    const right: FlyerItem[] = [];
    const leftCats: string[] = [];
    const rightCats: string[] = [];
    for (const [cat, catItems] of sortedCats) {
      if (left.length <= right.length) {
        left.push(...catItems);
        leftCats.push(cat);
      } else {
        right.push(...catItems);
        rightCats.push(cat);
      }
    }
    if (left.length <= 14 && right.length <= 14) {
      return {
        leftTitleTop: leftCats.length === 1 ? `${leftCats[0].toUpperCase()}` : "TOP PET",
        leftTitleBottom: leftCats.length === 1 ? "SPECIALS" : "DEALS",
        rightTitleTop: rightCats.length === 1 ? `${rightCats[0].toUpperCase()}` : "ESSENTIALS",
        rightTitleBottom: rightCats.length === 1 ? "SPECIALS" : "& GIFTS",
        leftItems: left,
        rightItems: right,
      };
    }
  }

  const mid = Math.ceil(items.length / 2);
  return {
    leftTitleTop: "BEST SELLERS",
    leftTitleBottom: "& DAILY DEALS",
    rightTitleTop: "PET ESSENTIALS",
    rightTitleBottom: "& MORE SAVINGS",
    leftItems: items.slice(0, mid),
    rightItems: items.slice(mid),
  };
}

function getDynamicGridSpec(
  itemCount: number,
  defaultCols: number,
  maxRows: number
): { cols: number; rows: number; fillerSpan: number; spacious: boolean } {
  if (itemCount <= 0) {
    return { cols: defaultCols, rows: maxRows, fillerSpan: 0, spacious: false };
  }
  let cols = defaultCols;
  if (itemCount <= 6) cols = Math.min(defaultCols, 2);
  else if (itemCount <= 12) cols = Math.min(defaultCols, 3);
  else if (itemCount === 15 && defaultCols === 4) cols = 3;

  const rows = Math.min(maxRows, Math.max(1, Math.ceil(itemCount / cols)));
  const totalSlots = cols * rows;
  const remainder = totalSlots - itemCount;
  const fillerSpan = remainder > 0 ? remainder : 0;
  const spacious = rows <= 4 || cols <= 3;

  return { cols, rows, fillerSpan, spacious };
}

export function isCircularLayout(layoutId: FlyerDocument["layoutId"]): boolean {
  return (
    layoutId === "promo-cover" ||
    layoutId === "blowout-circular" ||
    layoutId === "split-deals" ||
    layoutId === "mega-grid"
  );
}

export default function CircularLayouts({ flyer }: { flyer: FlyerDocument }) {
  const preset = EVENT_PRESETS.find((p) => p.id === flyer.presetId) || EVENT_PRESETS[0];
  const logo = STORE_LOGOS[flyer.logoVariant] || STORE_LOGOS.parrot;
  const theme = getCircularTheme(
    flyer.presetId,
    flyer.eventMode,
    flyer.wordArtStyleId,
    flyer.headerThemeId
  );

  const eventTitle =
    flyer.eventMode === "preset"
      ? flyer.presetTitle?.trim() || preset.label
      : flyer.customTitle?.trim() || "CENTRAL PET MEGA SALE";

  const isLandscape = flyer.orientation === "landscape";
  const isSquare = flyer.orientation === "square";

  const printPageRule = isLandscape
    ? "@media print { @page { size: letter landscape; margin: 0; } }"
    : isSquare
      ? "@media print { @page { size: 8.5in 8.5in; margin: 0; } }"
      : "@media print { @page { size: letter portrait; margin: 0; } }";

  // 1:1 SQUARE SOCIAL: Cap at 6 glossy horizontal-split cards per slide
  if (isSquare) {
    const slides = balancePages(flyer.items, 6);

    return (
      <div className="space-y-6">
        <style>{printPageRule}</style>
        {slides.map((slideItems, sIdx) => {
          const rows = Math.max(1, Math.ceil(slideItems.length / 2));
          const remainder = rows * 2 - slideItems.length;
          return (
            <div
              key={sIdx}
              className="flyer-sheet print-only-container flyer-slide-break relative mx-auto flex h-[760px] w-[760px] max-w-full flex-col overflow-hidden rounded-xl shadow-2xl"
              style={{ background: theme.pageBg }}
            >
              <CircularBackdropMotifs theme={theme} />

              <div className="relative z-10 flex items-center justify-between px-5 pt-3 pb-3">
                <div className="flex items-center gap-2">
                  <img
                    src={logo.src}
                    alt="Central Pet Inc."
                    crossOrigin="anonymous"
                    className="h-9 w-auto rounded bg-white px-1.5 py-0.5 object-contain shadow"
                  />
                  <div className="text-white">
                    <div className="text-sm font-black uppercase tracking-tight leading-none">
                      CENTRAL PET INC.
                    </div>
                    <div className="text-[10px] font-bold text-slate-200">
                      {STORE_INFO.phone} • {STORE_INFO.website}
                    </div>
                  </div>
                </div>
                <div className="pr-1 text-right">
                  <div
                    className="pr-1 text-xl font-black uppercase italic leading-none tracking-tight text-white"
                    style={{ textShadow: "0 2px 6px rgba(0,0,0,0.65)" }}
                  >
                    {eventTitle}
                  </div>
                  {flyer.dateRange && (
                    <div
                      className="mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase"
                      style={{ backgroundColor: theme.accentGold, color: "#0B1F3A" }}
                    >
                      {flyer.dateRange}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative z-10 flex-1 px-3.5 py-1.5 min-h-0">
                {slideItems.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                    Add products in Step 2 to see your live square flyer here.
                  </div>
                ) : (
                  <div
                    className="grid h-full grid-cols-2 gap-2.5"
                    style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
                  >
                    {slideItems.map((item) => (
                      <CircularProductCard
                        key={item.id}
                        item={item}
                        theme={theme}
                        density="square"
                        showSavingsPercent={flyer.layoutId === "split-deals"}
                      />
                    ))}
                    {remainder > 0 && (
                      <CornerEventStampTile
                        eventTitle={eventTitle}
                        theme={theme}
                        spanCols={remainder}
                      />
                    )}
                  </div>
                )}
              </div>

              <div
                className="relative z-10 flex items-center justify-between px-4 py-2 text-[10.5px] font-bold text-white"
                style={{ background: theme.footerBg }}
              >
                <span>Agincourt Mall &amp; Eglinton • {STORE_INFO.phone}</span>
                <span style={{ color: theme.footerAccent }}>
                  {slides.length > 1 ? `Slide ${sIdx + 1}/${slides.length} • ` : ""}
                  {STORE_INFO.website}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // PORTRAIT (816x1056) & LANDSCAPE (1056x816) LETTER SHEETS
  const sheetDimClass = isLandscape ? "w-[1056px] h-[816px]" : "w-[816px] h-[1056px]";

  const maxPerPage =
    flyer.layoutId === "promo-cover"
      ? isLandscape
        ? 25
        : 24
      : flyer.layoutId === "blowout-circular"
        ? isLandscape
          ? 30
          : 28
        : flyer.layoutId === "split-deals"
          ? 28
          : isLandscape
            ? 30
            : 32;

  const pages = balancePages(flyer.items, maxPerPage);

  return (
    <div className="space-y-6 overflow-x-auto pb-2">
      <style>{printPageRule}</style>
      {pages.map((pageItems, pIdx) => {
        // 1. PROMO COVER (38880.jpg inspired)
        if (flyer.layoutId === "promo-cover") {
          const defaultCols = isLandscape ? 5 : 4;
          const maxRows = isLandscape ? 5 : 6;
          const grid = getDynamicGridSpec(pageItems.length, defaultCols, maxRows);
          // Portrait cells that are tall (rows <= 3 on portrait or narrow 5-col landscape with rows <= 3) use stacked vertical layout
          const useStacked =
            (!isLandscape && grid.rows <= 4 && grid.cols >= 3) ||
            (isLandscape && grid.cols >= 5 && grid.rows <= 3);
          const teaserItems = pageItems.slice(0, 3);
          const lowestPrice = pageItems.length
            ? Math.min(...pageItems.map((i) => (i.salePrice > 0 ? i.salePrice : i.regularPrice)))
            : 0;

          return (
            <div
              key={pIdx}
              className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
              style={{ background: theme.pageBg }}
            >
              <CircularBackdropMotifs theme={theme} />

              <div className="relative z-10 grid grid-cols-[auto_1fr_1fr] items-center gap-3 bg-white px-4 py-1.5 text-[#0B1F3A] shadow-sm">
                <img
                  src={logo.src}
                  alt="Central Pet Inc."
                  crossOrigin="anonymous"
                  className="h-7 w-auto object-contain"
                />

                <div className="flex items-center justify-center gap-1.5 border-l border-slate-300 pl-3">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: theme.pillBg }}
                  >
                    <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
                    </svg>
                  </span>
                  <div className="leading-tight">
                    <div className="text-[10px] font-black uppercase">
                      {STORE_INFO.locations[0].name}
                    </div>
                    <div className="text-[9px] font-semibold text-slate-600">
                      3850 Sheppard Ave E, Unit 60, Scarborough
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 border-l border-slate-300 pl-3">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: theme.pillBg }}
                  >
                    <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
                    </svg>
                  </span>
                  <div className="leading-tight">
                    <div className="text-[10px] font-black uppercase">
                      {STORE_INFO.locations[1].name}
                    </div>
                    <div className="text-[9px] font-semibold text-slate-600">
                      1921 Eglinton Ave E, Unit 8A, Scarborough
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`relative z-10 flex flex-col items-center justify-center px-4 text-center ${
                  isLandscape ? "pt-1.5 pb-1" : "pt-2.5 pb-1.5"
                }`}
              >
                <h1
                  className={`font-black uppercase italic leading-[0.92] tracking-tight text-white ${
                    isLandscape ? "text-[30px]" : "text-[40px]"
                  }`}
                  style={{ textShadow: "0 4px 10px rgba(0,0,0,0.65)" }}
                >
                  {eventTitle}
                </h1>
                <div
                  className="mt-1 max-w-[92%] -skew-x-12 rounded-xs px-5 py-0.5 shadow-lg"
                  style={{ background: theme.ribbonBg, color: theme.ribbonText }}
                >
                  <span
                    className={`inline-block skew-x-12 font-black uppercase ${
                      (flyer.subtitle?.trim().length || 0) > 28
                        ? "text-[10px] tracking-[0.1em]"
                        : "text-[12px] tracking-[0.2em]"
                    }`}
                  >
                    {flyer.subtitle?.trim() || "SALES EVENT"}
                  </span>
                </div>

                <div
                  className={`mt-1.5 flex w-full max-w-[680px] items-center gap-4 rounded-xl bg-black/25 px-3.5 py-1 border border-white/15 ${
                    flyer.dateRange ? "justify-between" : "justify-center"
                  }`}
                >
                  {flyer.dateRange ? (
                    <div className="flex items-center gap-2 text-left">
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded-md border text-white"
                        style={{
                          borderColor: theme.accentGold,
                          backgroundColor: "rgba(0,0,0,0.35)",
                        }}
                      >
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                          <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zm0 16H5V10h14v10z" />
                        </svg>
                      </div>
                      <div className="leading-none">
                        <div className="text-[8.5px] font-extrabold uppercase tracking-wider text-slate-200">
                          EVENT DATES
                        </div>
                        <div
                          className="text-[14px] font-black uppercase tracking-tight"
                          style={{ color: theme.accentGold }}
                        >
                          {flyer.dateRange}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-100">
                      In-Store &amp; Local Pickup • While Supplies Last
                    </div>
                  )}

                  {teaserItems.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1">
                        {teaserItems.map((it) => (
                          <div
                            key={it.id}
                            className="h-6 w-6 overflow-hidden rounded-md bg-white p-0.5 shadow"
                          >
                            <img
                              src={it.imageUrl || CATEGORY_ICONS[it.category] || CATEGORY_ICONS.Other}
                              alt=""
                              crossOrigin="anonymous"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="text-left leading-tight text-white">
                        <div className="text-[8.5px] font-bold text-slate-200">
                          Pet Deals Starting From
                        </div>
                        <div
                          className="text-[12.5px] font-black tabular-nums"
                          style={{ color: theme.accentGold }}
                        >
                          {formatCircularPrice(lowestPrice)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative z-10 flex-1 min-h-0 px-3 py-1.5">
                {pageItems.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                    Add products in Step 2 to preview your Promo Cover flyer.
                  </div>
                ) : (
                  <div
                    className="grid h-full w-full gap-1.5"
                    style={{
                      gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
                    }}
                  >
                    {pageItems.map((item) => (
                      <CircularProductCard
                        key={item.id}
                        item={item}
                        theme={theme}
                        density="cover"
                        spacious={grid.spacious}
                        stacked={useStacked}
                      />
                    ))}
                    {grid.fillerSpan > 0 && (
                      <CornerEventStampTile
                        eventTitle={eventTitle}
                        theme={theme}
                        spanCols={grid.fillerSpan}
                      />
                    )}
                  </div>
                )}
              </div>

              <RichThreeColFooter
                theme={theme}
                promoNote={flyer.promoNote}
                pageIndex={pIdx}
                totalPages={pages.length}
                compact={isLandscape}
              />
            </div>
          );
        }

        // 2. BLOWOUT CIRCULAR (38881.jpg inspired)
        if (flyer.layoutId === "blowout-circular") {
          const defaultCols = isLandscape ? 5 : 4;
          const maxRows = isLandscape ? 6 : 7;
          const grid = getDynamicGridSpec(pageItems.length, defaultCols, maxRows);
          const useStacked =
            (!isLandscape && grid.rows <= 4 && grid.cols >= 3) ||
            (isLandscape && grid.cols >= 5 && grid.rows <= 3);

          return (
            <div
              key={pIdx}
              className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
              style={{ background: theme.pageBg }}
            >
              <CircularBackdropMotifs theme={theme} />

              <div
                className={`relative z-10 flex flex-col items-center px-4 text-center ${
                  isLandscape ? "pt-2 pb-1" : "pt-2.5 pb-1.5"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <img
                    src={logo.src}
                    alt="Central Pet Inc."
                    crossOrigin="anonymous"
                    className="h-7 w-auto rounded bg-white px-1.5 py-0.5 object-contain shadow"
                  />
                  <span className="text-sm font-black uppercase tracking-wider text-white">
                    CENTRAL PET INC.
                  </span>
                </div>

                <div
                  className="w-full max-w-[600px] rounded-2xl px-6 py-1.5"
                  style={{
                    backgroundColor: theme.headerSurface,
                    border: `2px solid ${theme.plaqueBorder}`,
                    boxShadow: theme.plaqueGlow,
                  }}
                >
                  <div
                    className={`font-black uppercase italic leading-tight tracking-wide ${
                      isLandscape ? "text-[21px]" : "text-[26px]"
                    }`}
                    style={{ color: theme.accentGold }}
                  >
                    {eventTitle}
                  </div>
                  <div
                    className={`font-extrabold uppercase leading-snug tracking-[0.12em] text-white ${
                      isLandscape ? "text-[10px]" : "text-[11px]"
                    }`}
                  >
                    {(() => {
                      const sub = flyer.subtitle?.trim() || "YOUR DAILY PET ESSENTIALS";
                      return flyer.dateRange ? `${sub} • ${flyer.dateRange}` : sub;
                    })()}
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex-1 min-h-0 px-3 py-1">
                {pageItems.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                    Add products in Step 2 to preview your Blowout Circular.
                  </div>
                ) : (
                  <div
                    className="grid h-full w-full gap-1.5"
                    style={{
                      gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
                    }}
                  >
                    {pageItems.map((item) => (
                      <CircularProductCard
                        key={item.id}
                        item={item}
                        theme={theme}
                        density="compact"
                        spacious={grid.spacious}
                        stacked={useStacked}
                      />
                    ))}
                    {grid.fillerSpan > 0 && (
                      <CornerEventStampTile
                        eventTitle={eventTitle}
                        theme={theme}
                        spanCols={grid.fillerSpan}
                      />
                    )}
                  </div>
                )}
              </div>

              <div
                className={`relative z-10 flex flex-col items-center justify-end bg-[#06090F] px-4 pb-2.5 text-center ${
                  isLandscape ? "pt-3.5" : "pt-4"
                }`}
                style={{
                  clipPath: "polygon(0 14%, 100% 0, 100% 100%, 0 100%)",
                }}
              >
                <div
                  className={`font-black uppercase italic leading-[0.9] tracking-tight text-white ${
                    isLandscape ? "text-[26px]" : "text-[34px]"
                  }`}
                >
                  {eventTitle}
                </div>
                <div
                  className="mt-1 -skew-x-12 rounded-xs px-6 py-0.5 shadow"
                  style={{ background: theme.ribbonBg, color: theme.ribbonText }}
                >
                  <span className="inline-block skew-x-12 text-[11.5px] font-black uppercase tracking-[0.22em]">
                    {flyer.dateRange ? `SALES EVENT • ${flyer.dateRange}` : "SALES EVENT"}
                  </span>
                </div>
                <div className="mt-1.5 text-[9px] font-semibold text-slate-200">
                  Agincourt Mall (3850 Sheppard E) &amp; Eglinton (1921 Eglinton E) •{" "}
                  <span className="whitespace-nowrap font-extrabold" style={{ color: theme.footerAccent }}>
                    {STORE_INFO.phone}
                  </span>{" "}
                  • {STORE_INFO.website}
                  {pages.length > 1 ? ` • Page ${pIdx + 1}/${pages.length}` : ""}
                </div>
              </div>
            </div>
          );
        }

        // 3. SPLIT DEALS (38879.jpg left page inspired)
        if (flyer.layoutId === "split-deals") {
          const split = splitItemsForDualZone(pageItems);
          const leftRows = Math.max(1, Math.ceil(split.leftItems.length / 2));
          const rightRows = Math.max(1, Math.ceil(split.rightItems.length / 2));
          // Vertical cells (tall narrow cards on Portrait when <= 5 rows) stack text on top & image below!
          const leftStacked = !isLandscape && leftRows <= 5;
          const rightStacked = !isLandscape && rightRows <= 5;

          return (
            <div
              key={pIdx}
              className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
              style={{ background: theme.pageBg }}
            >
              <CircularBackdropMotifs theme={theme} />

              <div className="relative z-10 flex items-center justify-between gap-2 bg-black/35 px-3 py-1 text-white border-b border-white/15">
                <div className="flex min-w-0 items-center gap-2">
                  <img
                    src={logo.src}
                    alt="Central Pet Inc."
                    crossOrigin="anonymous"
                    className="h-6 w-auto shrink-0 rounded bg-white px-1 py-0.5 object-contain"
                  />
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-xs font-black uppercase tracking-wide">
                      CENTRAL PET INC. — {eventTitle}
                    </div>
                    {flyer.subtitle?.trim() && (
                      <div className="truncate text-[9px] font-semibold text-slate-200">
                        {flyer.subtitle.trim()}
                      </div>
                    )}
                  </div>
                </div>
                {flyer.dateRange && (
                  <span
                    className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase"
                    style={{ backgroundColor: theme.accentGold, color: "#0B1F3A" }}
                  >
                    {flyer.dateRange}
                  </span>
                )}
              </div>

              <div className="relative z-10 flex flex-1 min-h-0 gap-3 px-2.5 py-2">
                {/* Left Zone */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div
                    className="flex h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-white/30 px-3 shadow-lg"
                    style={{ background: theme.sectionHeaderLeftBg }}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                        <path d="M21.41 11.58l-9-9A2 2 0 0011 2H4a2 2 0 00-2 2v7a2 2 0 00.59 1.42l9 9a2 2 0 002.82 0l7-7a2 2 0 000-2.84zM6.5 8A1.5 1.5 0 118 6.5 1.5 1.5 0 016.5 8z" />
                      </svg>
                    </div>
                    <div className="leading-none italic">
                      <div className="text-[12.5px] font-black uppercase text-white">
                        {split.leftTitleTop}
                      </div>
                      <div
                        className="text-[18px] font-black uppercase tracking-tight"
                        style={{ color: theme.accentGold }}
                      >
                        {split.leftTitleBottom}
                      </div>
                    </div>
                  </div>

                  <div
                    className="grid flex-1 min-h-0 grid-cols-2 gap-1.5"
                    style={{ gridTemplateRows: `repeat(${leftRows}, minmax(0, 1fr))` }}
                  >
                    {split.leftItems.map((item, idx) => {
                      const isOddLast =
                        split.leftItems.length % 2 === 1 && idx === split.leftItems.length - 1;
                      return (
                        <div key={item.id} className={`min-w-0 ${isOddLast ? "col-span-2" : ""}`}>
                          <CircularProductCard
                            item={item}
                            theme={theme}
                            density="split"
                            showSavingsPercent
                            wide={isOddLast}
                            spacious={leftRows <= 4}
                            stacked={leftStacked}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="w-[2px] shrink-0 rounded-full"
                  style={{ background: theme.dividerColor }}
                />

                {/* Right Zone */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div
                    className="flex h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-white/30 px-3 shadow-lg"
                    style={{ background: theme.sectionHeaderRightBg }}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                        <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 00-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-2 .89-2 2v4h20V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-5 10v6c0 1.11.89 2 2 2h12c1.11 0 2-.89 2-2v-6H4z" />
                      </svg>
                    </div>
                    <div className="leading-none italic">
                      <div className="text-[12.5px] font-black uppercase text-white">
                        {split.rightTitleTop}
                      </div>
                      <div
                        className="text-[18px] font-black uppercase tracking-tight"
                        style={{ color: theme.accentGold }}
                      >
                        {split.rightTitleBottom}
                      </div>
                    </div>
                  </div>

                  <div
                    className="grid flex-1 min-h-0 grid-cols-2 gap-1.5"
                    style={{ gridTemplateRows: `repeat(${rightRows}, minmax(0, 1fr))` }}
                  >
                    {split.rightItems.map((item, idx) => {
                      const isOddLast =
                        split.rightItems.length % 2 === 1 && idx === split.rightItems.length - 1;
                      return (
                        <div key={item.id} className={`min-w-0 ${isOddLast ? "col-span-2" : ""}`}>
                          <CircularProductCard
                            item={item}
                            theme={theme}
                            density="split"
                            showSavingsPercent
                            wide={isOddLast}
                            spacious={rightRows <= 4}
                            stacked={rightStacked}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <SlimStoreFooter
                promoNote={flyer.promoNote}
                theme={theme}
                pageIndex={pIdx}
                totalPages={pages.length}
              />
            </div>
          );
        }

        // 4. MEGA BLOWOUT GRID UPGRADE (38879.jpg right page inspired)
        const defaultCols = isLandscape ? 5 : 4;
        const maxRows = isLandscape ? 6 : 8;
        const grid = getDynamicGridSpec(pageItems.length, defaultCols, maxRows);
        const useStacked =
          (!isLandscape && grid.rows <= 4 && grid.cols >= 3) ||
          (isLandscape && grid.cols >= 5 && grid.rows <= 3);

        return (
          <div
            key={pIdx}
            className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
            style={{ background: theme.pageBg }}
          >
            <CircularBackdropMotifs theme={theme} />

            <div
              className={`relative z-10 flex items-center justify-between px-4 ${
                isLandscape ? "pt-2 pb-1" : "pt-2.5 pb-1.5"
              }`}
            >
              <img
                src={logo.src}
                alt="Central Pet Inc."
                crossOrigin="anonymous"
                className="h-9 w-auto rounded-lg bg-white px-1.5 py-0.5 object-contain shadow-md"
              />

              <div className="flex max-w-[66%] flex-col items-center -rotate-1">
                <div
                  className="rounded-xl px-5 py-1 text-center"
                  style={{
                    backgroundColor: theme.headerSurface,
                    border: `2px solid ${theme.plaqueBorder}`,
                    boxShadow: theme.plaqueGlow,
                  }}
                >
                  <div
                    className={`font-black uppercase italic leading-none tracking-tight text-white ${
                      isLandscape ? "text-[16px]" : "text-[20px]"
                    }`}
                  >
                    {eventTitle}
                  </div>
                </div>
                <div
                  className="-mt-1.5 -skew-x-12 rounded-xs px-5 py-0.5 shadow-lg"
                  style={{ background: theme.ribbonBg, color: theme.ribbonText }}
                >
                  <span
                    className={`inline-block skew-x-12 font-black uppercase italic tracking-wide ${
                      (flyer.subtitle?.trim().length || 0) > 26
                        ? "text-[10.5px]"
                        : isLandscape
                          ? "text-[13px]"
                          : "text-[15px]"
                    }`}
                  >
                    {flyer.subtitle?.trim() || "SUPER LOW PRICES"}
                  </span>
                </div>
              </div>

              <div className="text-right text-white">
                <div className="text-[10px] font-black uppercase tracking-wide">
                  CENTRAL PET INC.
                </div>
                {flyer.dateRange && (
                  <div
                    className="mt-0.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase"
                    style={{ backgroundColor: theme.accentGold, color: "#0B1F3A" }}
                  >
                    {flyer.dateRange}
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 flex-1 min-h-0 px-2.5 py-1">
              {pageItems.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                  Add products in Step 2 to preview your Mega Blowout Grid.
                </div>
              ) : (
                <div
                  className="grid h-full w-full gap-x-1.5 gap-y-[5px]"
                  style={{
                    gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
                  }}
                >
                  {pageItems.map((item) => (
                    <CircularProductCard
                      key={item.id}
                      item={item}
                      theme={theme}
                      density="compact"
                      spacious={grid.spacious}
                      stacked={useStacked}
                    />
                  ))}
                  {grid.fillerSpan > 0 && (
                    <CornerEventStampTile
                      eventTitle={eventTitle}
                      theme={theme}
                      spanCols={grid.fillerSpan}
                    />
                  )}
                </div>
              )}
            </div>

            <SlimStoreFooter
              promoNote={flyer.promoNote}
              theme={theme}
              pageIndex={pIdx}
              totalPages={pages.length}
            />
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { calcItemPricing } from "@/lib/catalog";
import {
  formatCircularPrice,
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

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function CircularBackdropMotifs({ theme }: { theme: CircularTheme }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
      viewBox="0 0 816 1056"
    >
      {/* Soft bokeh glow circles */}
      <circle cx="88" cy="72" r="46" fill={theme.motifColor} opacity="0.11" />
      <circle cx="740" cy="84" r="54" fill={theme.motifColor} opacity="0.10" />
      <circle cx="170" cy="148" r="18" fill="#FFFFFF" opacity="0.10" />
      <circle cx="655" cy="142" r="22" fill={theme.motifColor} opacity="0.12" />
      <circle cx="48" cy="480" r="34" fill={theme.motifColor} opacity="0.06" />
      <circle cx="776" cy="560" r="40" fill={theme.motifColor} opacity="0.06" />
      <circle cx="110" cy="960" r="44" fill={theme.motifColor} opacity="0.08" />
      <circle cx="715" cy="940" r="48" fill={theme.motifColor} opacity="0.09" />

      {/* Four-point festive sparkles in header flanks */}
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

      {/* Subtle Central Pet paw watermarks in upper corners */}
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
}: {
  item: FlyerItem;
  theme: CircularTheme;
  density: "cover" | "compact" | "split" | "square";
  showSavingsPercent?: boolean;
  wide?: boolean;
}) {
  const { reg, sale, hasDiscount, savings, percentOff } = calcItemPricing(
    item.regularPrice,
    item.salePrice
  );
  const displayPrice = sale > 0 ? sale : reg;
  const fallbackIcon = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Other;
  const isCompact = density === "compact";
  const isSquare = density === "square";

  return (
    <div
      className="flyer-card-avoid-break relative flex h-full w-full overflow-hidden rounded-[9px] p-[5px]"
      style={{
        backgroundColor: theme.cardBg,
        border: theme.cardBorder,
        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.28)",
      }}
    >
      {/* Left: Pure white product image well so product photos never turn muddy */}
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-white ${
          wide ? "w-[46%]" : isSquare ? "w-[45%]" : "w-[44%]"
        }`}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            crossOrigin="anonymous"
            className="h-full w-full object-contain p-[2px]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#F8F5EE] p-1 text-center">
            <img
              src={fallbackIcon}
              alt={item.category}
              crossOrigin="anonymous"
              className={isCompact ? "h-8 w-8 object-contain" : "h-10 w-10 object-contain"}
            />
            <span className="mt-0.5 text-[7px] font-extrabold uppercase tracking-wider text-slate-500">
              {item.category}
            </span>
          </div>
        )}
      </div>

      {/* Right: Tight vertical title + price + high-contrast savings pill */}
      <div
        className={`flex min-w-0 flex-1 flex-col items-center justify-between pl-[5px] text-center ${
          wide ? "py-1 px-2" : ""
        }`}
      >
        <div className="w-full min-w-0">
          <h3
            className={`w-full overflow-hidden font-extrabold text-[#111827] pb-[1px] [display:-webkit-box] [-webkit-box-orient:vertical] break-words ${
              wide
                ? "text-[12px] leading-[1.16] [-webkit-line-clamp:2]"
                : isSquare
                  ? "text-[11.5px] leading-[1.18] [-webkit-line-clamp:2]"
                  : isCompact
                    ? "text-[9.5px] leading-[1.15] [-webkit-line-clamp:2]"
                    : "text-[10.2px] leading-[1.16] [-webkit-line-clamp:2]"
            }`}
          >
            {item.title}
          </h3>
          {item.sizeOrSpec && (
            <div
              className={`truncate font-semibold text-slate-500 ${
                wide ? "text-[10px]" : isCompact ? "text-[8px]" : "text-[8.5px]"
              }`}
            >
              ({item.sizeOrSpec})
            </div>
          )}
        </div>

        <div className="flex w-full flex-col items-center">
          {hasDiscount && (
            <span
              className={`font-bold line-through tabular-nums ${
                wide
                  ? "text-[11px] leading-tight"
                  : isCompact
                    ? "text-[8.5px] leading-none"
                    : "text-[9.5px] leading-tight"
              }`}
              style={{ color: theme.cardWasColor }}
            >
              Was {formatCircularPrice(reg)}
            </span>
          )}

          <div
            className={`font-black tracking-[-0.03em] tabular-nums ${
              wide
                ? "text-[23px] leading-none"
                : isSquare
                  ? "text-[21px] leading-[1.02]"
                  : displayPrice >= 1000
                    ? "text-[14.5px] leading-[1.02]"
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
              className={`mt-[2px] inline-flex max-w-full items-center justify-center overflow-hidden text-ellipsis whitespace-nowrap rounded-full font-extrabold tracking-tight tabular-nums ${
                wide
                  ? "px-2.5 py-[3px] text-[10px] leading-none"
                  : showSavingsPercent
                    ? "px-[5px] py-[2px] text-[7.5px] leading-none"
                    : isCompact
                      ? "px-[6px] py-[2px] text-[8px] leading-none"
                      : "px-[7px] py-[2.5px] text-[8.5px] leading-none"
              }`}
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              {showSavingsPercent
                ? `Save ${formatCircularPrice(savings)} (${percentOff}%)`
                : `Save ${formatCircularPrice(savings)}`}
            </span>
          ) : (
            <span
              className={`mt-[2px] inline-flex items-center justify-center whitespace-nowrap rounded-full font-extrabold uppercase tracking-[0.04em] ${
                isCompact
                  ? "px-[6px] py-[2px] text-[7.5px] leading-none"
                  : "px-[7px] py-[2.5px] text-[8px] leading-none"
              }`}
              style={{ backgroundColor: "#0B1F3A", color: "#FFFFFF" }}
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
}: {
  eventTitle: string;
  theme: CircularTheme;
}) {
  return (
    <div
      className="flyer-card-avoid-break flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[9px] bg-[#070B12] p-2 text-center shadow-inner"
      style={{ border: `2px solid ${theme.accentGold}` }}
    >
      <div className="text-[14px] font-black uppercase italic leading-[0.98] tracking-tight text-white line-clamp-2">
        {eventTitle}
      </div>
      <div
        className="mt-1.5 -skew-x-12 rounded-xs px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider"
        style={{ backgroundColor: theme.accentGold, color: "#0B1F3A" }}
      >
        <span className="inline-block skew-x-12">DEALS</span>
      </div>
      <div className="mt-1 text-[8px] font-bold uppercase tracking-wider text-slate-300">
        {STORE_INFO.website}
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
  return (
    <div
      className="relative z-10 flex items-center justify-between gap-2 px-3 py-1 text-[9px] text-white"
      style={{ background: theme.footerBg }}
    >
      <span className="font-extrabold">
        <span style={{ color: theme.footerAccent }}>CENTRAL PET INC.</span> • Agincourt Mall (3850 Sheppard E) &amp; Eglinton (1921 Eglinton E) • {STORE_INFO.phone}
      </span>
      <span className="shrink-0 font-semibold text-slate-300">
        {totalPages > 1 ? `Page ${pageIndex + 1}/${totalPages} • ` : ""}
        {promoNote || "Prices in CAD. While supplies last. E&OE."}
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
        {/* Col 1: Call Us */}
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
              className="text-[13px] font-black tabular-nums"
              style={{ color: theme.footerAccent }}
            >
              {STORE_INFO.phone}
            </div>
          </div>
        </div>

        {/* Col 2: Order Online Pill */}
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

        {/* Col 3: Store Specialists */}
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
          <span className="font-extrabold text-white">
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

  // Strategy 1: Price split ($20 & Under vs Featured Essentials) when both sides fit <= 14 items cleanly
  const under20 = items.filter((i) => (i.salePrice > 0 ? i.salePrice : i.regularPrice) <= 20);
  const over20 = items.filter((i) => (i.salePrice > 0 ? i.salePrice : i.regularPrice) > 20);
  if (
    under20.length >= 4 &&
    over20.length >= 4 &&
    under20.length <= 14 &&
    over20.length <= 14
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

  // Strategy 2: Category split when >= 2 categories exist and both sides stay <= 14 items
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

  // Strategy 3: Clean 50/50 fallback so neither column is ever empty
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
  const theme = getCircularTheme(flyer.presetId, flyer.eventMode, flyer.wordArtStyleId);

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

  // 1:1 SQUARE SOCIAL: Cap at 6 glossy horizontal-split cards per slide so Instagram/FB posts stay crisp
  if (isSquare) {
    const itemsPerSlide = 6;
    const slides = flyer.items.length > 0 ? chunkArray(flyer.items, itemsPerSlide) : [[]];

    return (
      <div className="space-y-6">
        <style>{printPageRule}</style>
        {slides.map((slideItems, sIdx) => (
          <div
            key={sIdx}
            className="flyer-sheet print-only-container flyer-slide-break relative mx-auto flex h-[760px] w-[760px] max-w-full flex-col overflow-hidden rounded-xl shadow-2xl"
            style={{ background: theme.pageBg }}
          >
            <CircularBackdropMotifs theme={theme} />

            {/* Compact glossy square header */}
            <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2">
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
              <div className="text-right">
                <div
                  className="text-xl font-black uppercase italic leading-none tracking-tight text-white"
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

            {/* 2x3 Glossy horizontal-split grid */}
            <div className="relative z-10 flex-1 px-3.5 py-1.5 min-h-0">
              {slideItems.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                  Add products in Step 2 to see your live square flyer here.
                </div>
              ) : (
                <div className="grid h-full grid-cols-2 grid-rows-3 gap-2">
                  {slideItems.map((item) => (
                    <CircularProductCard
                      key={item.id}
                      item={item}
                      theme={theme}
                      density="square"
                      showSavingsPercent={flyer.layoutId === "split-deals"}
                    />
                  ))}
                  {slideItems.length < 6 && (
                    <CornerEventStampTile eventTitle={eventTitle} theme={theme} />
                  )}
                </div>
              )}
            </div>

            {/* Compact square footer */}
            <div
              className="relative z-10 flex items-center justify-between px-4 py-2 text-[11px] font-bold text-white"
              style={{ background: theme.footerBg }}
            >
              <span>2 Scarborough Locations: Agincourt Mall &amp; Eglinton</span>
              <span style={{ color: theme.footerAccent }}>
                {slides.length > 1 ? `Slide ${sIdx + 1}/${slides.length} • ` : ""}
                {STORE_INFO.website}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // PORTRAIT (816x1056) & LANDSCAPE (1056x816) LETTER SHEETS
  const sheetDimClass = isLandscape ? "w-[1056px] h-[816px]" : "w-[816px] h-[1056px]";

  const itemsPerPage =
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

  const pages = flyer.items.length > 0 ? chunkArray(flyer.items, itemsPerPage) : [[]];

  return (
    <div className="space-y-6 overflow-x-auto pb-2">
      <style>{printPageRule}</style>
      {pages.map((pageItems, pIdx) => {
        // 1. PROMO COVER (38880.jpg inspired — 4x6 portrait / 5x5 landscape)
        if (flyer.layoutId === "promo-cover") {
          const cols = isLandscape ? 5 : 4;
          const rows = isLandscape ? 5 : 6;
          const capacity = cols * rows;
          const hasEmptyLast = pageItems.length > 0 && pageItems.length < capacity;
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

              {/* Crisp White Top Location Strip */}
              <div className="relative z-10 flex items-center justify-between bg-white px-4 py-1.5 text-[#0B1F3A] shadow-sm">
                <div className="flex items-center gap-2">
                  <img
                    src={logo.src}
                    alt="Central Pet Inc."
                    crossOrigin="anonymous"
                    className="h-7 w-auto object-contain"
                  />
                  <div className="h-6 w-[1px] bg-slate-300" />
                  <div className="flex items-center gap-1.5">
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
                </div>

                <div className="h-6 w-[1px] bg-slate-300" />

                <div className="leading-tight text-right">
                  <div className="text-[10px] font-black uppercase">
                    {STORE_INFO.locations[1].name}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-600">
                    1921 Eglinton Ave E, Unit 8A, Scarborough
                  </div>
                </div>
              </div>

              {/* Hero Event Banner */}
              <div
                className={`relative z-10 flex flex-col items-center justify-center px-4 text-center ${
                  isLandscape ? "pt-2 pb-1.5" : "pt-3 pb-2"
                }`}
              >
                <h1
                  className={`font-black uppercase italic leading-[0.92] tracking-tight text-white ${
                    isLandscape ? "text-[32px]" : "text-[42px]"
                  }`}
                  style={{ textShadow: "0 4px 10px rgba(0,0,0,0.65)" }}
                >
                  {eventTitle}
                </h1>
                <div
                  className="mt-1 max-w-[92%] -skew-x-12 rounded-xs px-6 py-0.5 shadow-lg"
                  style={{ background: theme.ribbonBg, color: theme.ribbonText }}
                >
                  <span className="inline-block skew-x-12 text-[13px] font-black uppercase tracking-[0.22em]">
                    {flyer.subtitle?.trim() && flyer.subtitle.trim().length <= 26
                      ? flyer.subtitle.trim()
                      : "SALES EVENT"}
                  </span>
                </div>

                {/* Date & Teaser Row */}
                <div className="mt-1.5 flex w-full items-center justify-between px-2">
                  <div className="flex items-center gap-2 text-left">
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-lg border text-white"
                      style={{
                        borderColor: theme.accentGold,
                        backgroundColor: "rgba(0,0,0,0.35)",
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                        <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zm0 16H5V10h14v10z" />
                      </svg>
                    </div>
                    <div className="leading-none">
                      <div className="text-[9px] font-extrabold uppercase tracking-wider text-slate-200">
                        {flyer.dateRange ? "EVENT DATES" : "STARTING"}
                      </div>
                      <div
                        className="text-[15px] font-black uppercase tracking-tight"
                        style={{ color: theme.accentGold }}
                      >
                        {flyer.dateRange || "TODAY"}
                      </div>
                    </div>
                  </div>

                  {teaserItems.length > 0 && (
                    <div className="flex items-center gap-2 rounded-lg bg-black/30 px-2.5 py-1 border border-white/15">
                      <div className="flex -space-x-1.5">
                        {teaserItems.map((it) => (
                          <div
                            key={it.id}
                            className="h-7 w-7 overflow-hidden rounded-md bg-white p-0.5 shadow"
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
                        <div className="text-[9px] font-bold text-slate-200">
                          Pet Deals Starting From
                        </div>
                        <div
                          className="text-[13px] font-black tabular-nums"
                          style={{ color: theme.accentGold }}
                        >
                          {formatCircularPrice(lowestPrice)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 4x6 / 5x5 Card Grid */}
              <div className="relative z-10 flex-1 min-h-0 px-3 py-1.5">
                {pageItems.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                    Add products in Step 2 to preview your Promo Cover flyer.
                  </div>
                ) : (
                  <div
                    className={`grid h-full gap-1.5 ${
                      isLandscape ? "grid-cols-5 grid-rows-5" : "grid-cols-4 grid-rows-6"
                    }`}
                  >
                    {pageItems.map((item) => (
                      <CircularProductCard
                        key={item.id}
                        item={item}
                        theme={theme}
                        density="cover"
                      />
                    ))}
                    {hasEmptyLast && (
                      <CornerEventStampTile eventTitle={eventTitle} theme={theme} />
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

        // 2. BLOWOUT CIRCULAR (38881.jpg inspired — 4x7 portrait / 5x6 landscape)
        if (flyer.layoutId === "blowout-circular") {
          const cols = isLandscape ? 5 : 4;
          const rows = isLandscape ? 6 : 7;
          const capacity = cols * rows;
          const hasEmptyLast = pageItems.length > 0 && pageItems.length < capacity;

          return (
            <div
              key={pIdx}
              className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
              style={{ background: theme.pageBg }}
            >
              <CircularBackdropMotifs theme={theme} />

              {/* Top Logo + Glowing Dark Title Plaque */}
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
                  className="w-full max-w-[590px] rounded-2xl px-6 py-1.5"
                  style={{
                    backgroundColor: theme.headerSurface,
                    border: `2px solid ${theme.plaqueBorder}`,
                    boxShadow: theme.plaqueGlow,
                  }}
                >
                  <div
                    className={`font-black uppercase leading-none tracking-wide text-white ${
                      isLandscape ? "text-[14px]" : "text-[17px]"
                    }`}
                  >
                    YOUR DAILY
                  </div>
                  <div
                    className={`font-black uppercase leading-tight tracking-wide ${
                      isLandscape ? "text-[22px]" : "text-[27px]"
                    }`}
                    style={{ color: theme.accentGold }}
                  >
                    PET ESSENTIALS
                  </div>
                </div>
              </div>

              {/* 4x7 / 5x6 Card Grid */}
              <div className="relative z-10 flex-1 min-h-0 px-3 py-1">
                {pageItems.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                    Add products in Step 2 to preview your Blowout Circular.
                  </div>
                ) : (
                  <div
                    className={`grid h-full gap-1.5 ${
                      isLandscape ? "grid-cols-5 grid-rows-6" : "grid-cols-4 grid-rows-7"
                    }`}
                  >
                    {pageItems.map((item) => (
                      <CircularProductCard
                        key={item.id}
                        item={item}
                        theme={theme}
                        density="compact"
                      />
                    ))}
                    {hasEmptyLast && (
                      <CornerEventStampTile eventTitle={eventTitle} theme={theme} />
                    )}
                  </div>
                )}
              </div>

              {/* Bold Slanted Bottom Event Banner */}
              <div
                className={`relative z-10 flex flex-col items-center justify-end bg-[#06090F] px-4 pb-1.5 text-center ${
                  isLandscape ? "pt-4" : "pt-5"
                }`}
                style={{
                  clipPath: "polygon(0 16%, 100% 0, 100% 100%, 0 100%)",
                }}
              >
                <div
                  className={`font-black uppercase italic leading-[0.9] tracking-tight text-white ${
                    isLandscape ? "text-[30px]" : "text-[40px]"
                  }`}
                >
                  {eventTitle}
                </div>
                <div
                  className="mt-1 -skew-x-12 rounded-xs px-6 py-0.5 shadow"
                  style={{ background: theme.ribbonBg, color: theme.ribbonText }}
                >
                  <span className="inline-block skew-x-12 text-[12px] font-black uppercase tracking-[0.22em]">
                    {flyer.dateRange ? `SALES EVENT • ${flyer.dateRange}` : "SALES EVENT"}
                  </span>
                </div>
                <div className="mt-1 text-[8.5px] font-semibold text-slate-300">
                  Agincourt Mall (3850 Sheppard E) &amp; Eglinton (1921 Eglinton E) • {STORE_INFO.phone} • {STORE_INFO.website}
                  {pages.length > 1 ? ` • Page ${pIdx + 1}/${pages.length}` : ""}
                </div>
              </div>
            </div>
          );
        }

        // 3. SPLIT DEALS (38879.jpg left page inspired — Two 2-col zones with icon headers)
        if (flyer.layoutId === "split-deals") {
          const split = splitItemsForDualZone(pageItems);
          const leftRows = Math.max(1, Math.ceil(split.leftItems.length / 2));
          const rightRows = Math.max(1, Math.ceil(split.rightItems.length / 2));
          const maxRows = Math.min(7, Math.max(leftRows, rightRows, 4));
          const gridRowClass =
            maxRows <= 4
              ? "grid-rows-4"
              : maxRows === 5
                ? "grid-rows-5"
                : maxRows === 6
                  ? "grid-rows-6"
                  : "grid-rows-7";

          return (
            <div
              key={pIdx}
              className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
              style={{ background: theme.pageBg }}
            >
              <CircularBackdropMotifs theme={theme} />

              {/* Slim Top Brand Bar */}
              <div className="relative z-10 flex items-center justify-between bg-black/35 px-3 py-1 text-white border-b border-white/15">
                <div className="flex items-center gap-2">
                  <img
                    src={logo.src}
                    alt="Central Pet Inc."
                    crossOrigin="anonymous"
                    className="h-6 w-auto rounded bg-white px-1 py-0.5 object-contain"
                  />
                  <span className="text-xs font-black uppercase tracking-wide">
                    CENTRAL PET INC. — {eventTitle}
                  </span>
                </div>
                {flyer.dateRange && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase"
                    style={{ backgroundColor: theme.accentGold, color: "#0B1F3A" }}
                  >
                    {flyer.dateRange}
                  </span>
                )}
              </div>

              {/* Two Side-by-Side 2-Column Zones */}
              <div className="relative z-10 flex flex-1 min-h-0 gap-3 px-2.5 py-2">
                {/* Left Zone */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div
                    className="flex h-[54px] shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-white/30 px-3 shadow-lg"
                    style={{ background: theme.sectionHeaderLeftBg }}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                        <path d="M21.41 11.58l-9-9A2 2 0 0011 2H4a2 2 0 00-2 2v7a2 2 0 00.59 1.42l9 9a2 2 0 002.82 0l7-7a2 2 0 000-2.84zM6.5 8A1.5 1.5 0 118 6.5 1.5 1.5 0 016.5 8z" />
                      </svg>
                    </div>
                    <div className="leading-none italic">
                      <div className="text-[13px] font-black uppercase text-white">
                        {split.leftTitleTop}
                      </div>
                      <div
                        className="text-[19px] font-black uppercase tracking-tight"
                        style={{ color: theme.accentGold }}
                      >
                        {split.leftTitleBottom}
                      </div>
                    </div>
                  </div>

                  <div className={`grid flex-1 min-h-0 grid-cols-2 ${gridRowClass} gap-1.5`}>
                    {split.leftItems.map((item, idx) => {
                      const isOddLast =
                        split.leftItems.length % 2 === 1 && idx === split.leftItems.length - 1;
                      return (
                        <div key={item.id} className={isOddLast ? "col-span-2" : ""}>
                          <CircularProductCard
                            item={item}
                            theme={theme}
                            density="split"
                            showSavingsPercent
                            wide={isOddLast}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Vertical Divider */}
                <div
                  className="w-[2px] shrink-0 rounded-full"
                  style={{ background: theme.dividerColor }}
                />

                {/* Right Zone */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div
                    className="flex h-[54px] shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-white/30 px-3 shadow-lg"
                    style={{ background: theme.sectionHeaderRightBg }}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                        <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 00-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-2 .89-2 2v4h20V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-5 10v6c0 1.11.89 2 2 2h12c1.11 0 2-.89 2-2v-6H4z" />
                      </svg>
                    </div>
                    <div className="leading-none italic">
                      <div className="text-[13px] font-black uppercase text-white">
                        {split.rightTitleTop}
                      </div>
                      <div
                        className="text-[19px] font-black uppercase tracking-tight"
                        style={{ color: theme.accentGold }}
                      >
                        {split.rightTitleBottom}
                      </div>
                    </div>
                  </div>

                  <div className={`grid flex-1 min-h-0 grid-cols-2 ${gridRowClass} gap-1.5`}>
                    {split.rightItems.map((item, idx) => {
                      const isOddLast =
                        split.rightItems.length % 2 === 1 && idx === split.rightItems.length - 1;
                      return (
                        <div key={item.id} className={isOddLast ? "col-span-2" : ""}>
                          <CircularProductCard
                            item={item}
                            theme={theme}
                            density="split"
                            showSavingsPercent
                            wide={isOddLast}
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

        // 4. MEGA BLOWOUT GRID UPGRADE (38879.jpg right page inspired — 4x8 portrait / 5x6 landscape)
        const cols = isLandscape ? 5 : 4;
        const rows = isLandscape ? 6 : 8;
        const capacity = cols * rows;
        const hasEmptyLast = pageItems.length > 0 && pageItems.length < capacity;

        return (
          <div
            key={pIdx}
            className={`flyer-sheet print-only-container flyer-slide-break relative mx-auto flex flex-col overflow-hidden rounded-xl shadow-2xl ${sheetDimClass}`}
            style={{ background: theme.pageBg }}
          >
            <CircularBackdropMotifs theme={theme} />

            {/* Tilted Dark Plaque + Skewed Super Low Prices Ribbon */}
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

              <div className="flex flex-col items-center -rotate-1">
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
                    TOP PET BRANDS FOR
                  </div>
                </div>
                <div
                  className="-mt-1.5 -skew-x-12 rounded-xs px-5 py-0.5 shadow-lg"
                  style={{ background: theme.ribbonBg, color: theme.ribbonText }}
                >
                  <span
                    className={`inline-block skew-x-12 font-black uppercase italic tracking-wide ${
                      isLandscape ? "text-[15px]" : "text-[18px]"
                    }`}
                  >
                    SUPER LOW PRICES
                  </span>
                </div>
              </div>

              <div className="text-right text-white">
                <div className="text-[10px] font-black uppercase tracking-wide">
                  {eventTitle}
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

            {/* 4x8 / 5x6 Glossy Grid + Corner Event Stamp Tile */}
            <div className="relative z-10 flex-1 min-h-0 px-2.5 py-1">
              {pageItems.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-lg font-bold text-white/80">
                  Add products in Step 2 to preview your Mega Blowout Grid.
                </div>
              ) : (
                <div
                  className={`grid h-full gap-x-1.5 gap-y-[5px] ${
                    isLandscape ? "grid-cols-5 grid-rows-6" : "grid-cols-4 grid-rows-8"
                  }`}
                >
                  {pageItems.map((item) => (
                    <CircularProductCard
                      key={item.id}
                      item={item}
                      theme={theme}
                      density="compact"
                    />
                  ))}
                  {hasEmptyLast && (
                    <CornerEventStampTile eventTitle={eventTitle} theme={theme} />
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

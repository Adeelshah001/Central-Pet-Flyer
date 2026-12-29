"use client";

import {
  CATEGORY_ICONS,
  EVENT_PRESETS,
  STORE_INFO,
  STORE_LOGOS,
  WORD_ART_STYLES,
} from "@/lib/events-and-assets";
import { calcItemPricing, formatCad } from "@/lib/catalog";
import { formatFlyerCardText } from "@/lib/circular-theme";
import CircularLayouts, { isCircularLayout } from "@/components/circular/CircularLayouts";
import type { FlyerDocument, FlyerItem } from "@/lib/types";

interface FlyerPreviewProps {
  flyer: FlyerDocument;
}

function ProductImage({ item, className }: { item: FlyerItem; className: string }) {
  if (item.imageUrl) {
    return (
      <img
        src={item.imageUrl}
        alt={item.title}
        crossOrigin="anonymous"
        className={`${className} object-contain mix-blend-multiply`}
      />
    );
  }
  const fallbackIcon = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Other;
  return (
    <div className={`${className} flex flex-col items-center justify-center bg-slate-50 rounded-lg p-2`}>
      <img
        src={fallbackIcon}
        alt={item.category}
        crossOrigin="anonymous"
        className="w-12 h-12 object-contain opacity-95"
      />
      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 mt-1">
        {item.category}
      </span>
    </div>
  );
}

function PriceBlock({
  item,
  large = false,
  compact = false,
}: {
  item: FlyerItem;
  large?: boolean;
  compact?: boolean;
}) {
  const { reg, sale, hasDiscount, savings, percentOff } = calcItemPricing(
    item.regularPrice,
    item.salePrice
  );

  return (
    <div className="mt-auto pt-1.5">
      {hasDiscount && (
        <div className="flex flex-wrap items-center justify-between gap-1 mb-0.5">
          <span
            className={`${
              large ? "text-base" : compact ? "text-[10px]" : "text-xs"
            } font-bold text-slate-500 line-through`}
          >
            WAS {formatCad(reg)}
          </span>
          <span
            className={`${
              large ? "text-sm px-2.5 py-0.5" : "text-[10px] px-1.5 py-0.5"
            } rounded-full bg-[#FBC02D] text-[#111827] font-black uppercase`}
          >
            {large ? `SAVE ${formatCad(savings)}` : `SAVE ${formatCad(savings)} (${percentOff}%)`}
          </span>
        </div>
      )}
      <div className="flex items-baseline gap-1">
        <span
          className={`${
            large ? "text-sm" : "text-[10px]"
          } font-extrabold uppercase text-[#C62828]`}
        >
          NOW
        </span>
        <span
          className={`${
            large ? "text-4xl" : compact ? "text-lg" : "text-2xl"
          } font-black text-[#C62828] leading-none tracking-tight`}
        >
          {formatCad(sale > 0 ? sale : reg)}
        </span>
      </div>
    </div>
  );
}

function CircularSavingsFlag({
  item,
  compact = false,
}: {
  item: FlyerItem;
  compact?: boolean;
}) {
  const { hasDiscount, savings, percentOff } = calcItemPricing(
    item.regularPrice,
    item.salePrice
  );
  if (!hasDiscount) return null;
  const label =
    savings >= 25 ? `SAVE $${Math.round(savings)}` : `${percentOff}% OFF`;
  return (
    <div
      className={`shrink-0 bg-[#C62828] text-white font-black uppercase rounded-bl-xl shadow-sm tracking-tight leading-none ${
        compact
          ? "-mt-2 -mr-2 text-[10px] px-2 py-1"
          : "-mt-2.5 -mr-2.5 text-[11px] px-2.5 py-1"
      }`}
    >
      {label}
    </div>
  );
}

function CircularHeroCard({
  item,
  tall = false,
}: {
  item: FlyerItem;
  tall?: boolean;
}) {
  const { reg, sale, hasDiscount } = calcItemPricing(item.regularPrice, item.salePrice);
  const { title, subtitle } = formatFlyerCardText(item.title, item.sizeOrSpec, 48);
  const titleSizeClass =
    title.length > 44 ? "text-[12px] leading-[1.15]" : "text-sm leading-tight";
  return (
    <div
      className={`flyer-card-avoid-break bg-white rounded-xl border border-slate-300 overflow-hidden p-2.5 flex flex-col justify-between shadow-sm ${
        tall ? "h-full" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-black uppercase tracking-wide text-[#0D47A1] truncate">
            {item.brand}
          </div>
          <h3 className={`${titleSizeClass} font-black text-[#111827] break-words mt-0.5`}>
            {title}
          </h3>
        </div>
        <CircularSavingsFlag item={item} />
      </div>

      {tall ? (
        <div className="flex-1 flex flex-col justify-between gap-1.5 mt-1.5">
          <div className="flex items-center justify-center flex-1">
            <ProductImage item={item} className="w-full h-36" />
          </div>
          <div>
            {subtitle && (
              <div className="text-[11px] font-semibold text-slate-600 mb-0.5 leading-snug">
                {subtitle}
              </div>
            )}
            {(() => {
              const firstNote = item.highlights?.[0]?.trim();
              if (!firstNote || firstNote.length > 48) return null;
              return (
                <p className="text-[10px] text-slate-600 leading-snug mb-1">
                  • {firstNote}
                </p>
              );
            })()}
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-2xl font-black text-[#C62828] leading-none tracking-tight">
                {formatCad(sale > 0 ? sale : reg)}
              </span>
              {hasDiscount && (
                <span className="text-[11px] font-bold text-slate-500">
                  Reg. <span className="line-through">{formatCad(reg)}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-2 items-center mt-1.5">
          <div className="col-span-6 min-w-0 flex flex-col justify-center">
            {subtitle && (
              <div className="text-[11px] font-semibold text-slate-600 mb-1 leading-snug">
                {subtitle}
              </div>
            )}
            {(() => {
              const firstNote = item.highlights?.[0]?.trim();
              if (!firstNote || firstNote.length > 60) return null;
              return (
                <p className="text-[10px] text-slate-600 leading-snug mb-1.5">
                  • {firstNote}
                </p>
              );
            })()}
            <div className="text-2xl font-black text-[#C62828] leading-none tracking-tight">
              {formatCad(sale > 0 ? sale : reg)}
            </div>
            {hasDiscount && (
              <div className="text-[11px] font-bold text-slate-500 mt-0.5">
                Reg. <span className="line-through">{formatCad(reg)}</span>
              </div>
            )}
          </div>
          <div className="col-span-6 flex items-center justify-center">
            <ProductImage item={item} className="w-full h-32" />
          </div>
        </div>
      )}
    </div>
  );
}

function CircularMiniCard({ item }: { item: FlyerItem }) {
  const { reg, sale, hasDiscount } = calcItemPricing(item.regularPrice, item.salePrice);
  const { title, subtitle } = formatFlyerCardText(item.title, item.sizeOrSpec, 42);
  const titleSizeClass =
    title.length > 40
      ? "text-[10.5px] leading-[1.15]"
      : title.length > 28
        ? "text-[11px] leading-[1.16]"
        : "text-xs leading-tight";
  return (
    <div className="flyer-card-avoid-break bg-white rounded-xl border border-slate-300 overflow-hidden p-2 flex flex-col justify-between shadow-sm flex-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[10px] font-black uppercase text-[#0D47A1] truncate">
          {item.brand}
        </div>
        <CircularSavingsFlag item={item} compact />
      </div>
      <div className="flex items-center gap-2 mt-0.5">
        <div className="min-w-0 flex-1">
          <h4 className={`${titleSizeClass} font-extrabold text-[#111827] break-words`}>
            {title}
          </h4>
          {subtitle && (
            <div className="text-[9.5px] font-semibold text-slate-600 leading-snug break-words mt-0.5">
              {subtitle}
            </div>
          )}
          <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-xl font-black text-[#C62828] leading-none">
              {formatCad(sale > 0 ? sale : reg)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] font-bold text-slate-500 line-through">
                Reg. {formatCad(reg)}
              </span>
            )}
          </div>
        </div>
        <ProductImage item={item} className="w-24 h-20 shrink-0" />
      </div>
    </div>
  );
}

function DynamicCircularGrid({
  items,
  isLandscape,
}: {
  items: FlyerItem[];
  isLandscape: boolean;
}) {
  // Sort a copy by highest price / savings so big-ticket hero items anchor the tall cells,
  // while smaller/lower-priced items stack cleanly in subdivided half-height mini-cells.
  const ranked = [...items].sort((a, b) => {
    const scoreA = Math.max(a.regularPrice, a.salePrice) + Math.max(0, a.regularPrice - a.salePrice) * 2;
    const scoreB = Math.max(b.regularPrice, b.salePrice) + Math.max(0, b.regularPrice - b.salePrice) * 2;
    return scoreB - scoreA;
  });

  // Top hero band: 2 wide hero cards (portrait) or 3 hero cards (landscape)
  const topCount = Math.min(isLandscape ? 3 : 2, ranked.length);
  const topHeroes = ranked.slice(0, topCount);
  const rest = ranked.slice(topCount);

  // Remaining items: build subdivided bento rows where 1 tall hero sits alongside 2 stacked mini-cells!
  const bentoRows: { hero?: FlyerItem; leftStack: FlyerItem[]; midStack: FlyerItem[] }[] = [];
  let cursor = 0;
  while (cursor < rest.length) {
    const remaining = rest.length - cursor;
    if (remaining >= 5) {
      // 1 tall hero + 2 stacked left + 2 stacked middle (exact reference circular look!)
      const hero = rest[cursor];
      const leftStack = rest.slice(cursor + 1, cursor + 3);
      const midStack = rest.slice(cursor + 3, cursor + 5);
      bentoRows.push({ hero, leftStack, midStack });
      cursor += 5;
    } else if (remaining === 4) {
      // Balanced 2x2 grid so 6-item pages never leave a stretched single orphan card
      bentoRows.push({
        leftStack: rest.slice(cursor, cursor + 2),
        midStack: rest.slice(cursor + 2, cursor + 4),
      });
      cursor += 4;
    } else if (remaining >= 3) {
      // 1 tall hero + 2 stacked mini-cells beside it
      const hero = rest[cursor];
      const leftStack = rest.slice(cursor + 1, cursor + 3);
      bentoRows.push({ hero, leftStack, midStack: [] });
      cursor += 3;
    } else {
      // 1 or 2 remaining items: horizontal mini cards side-by-side
      const leftStack = rest.slice(cursor);
      bentoRows.push({ leftStack, midStack: [] });
      cursor = rest.length;
    }
  }

  return (
    <div className="bg-slate-900 p-2 rounded-xl space-y-2">
      {/* Top Hero Band */}
      <div
        className={`grid gap-2 ${
          topHeroes.length === 1
            ? "grid-cols-1"
            : topHeroes.length === 2
              ? "grid-cols-2"
              : "grid-cols-3"
        }`}
      >
        {topHeroes.map((item) => (
          <CircularHeroCard key={item.id} item={item} />
        ))}
      </div>

      {/* Subdivided Bento Rows (stacked mini-cells paired with tall hero cells) */}
      {bentoRows.map((row, rIdx) => {
        if (row.hero && row.midStack.length > 0) {
          return (
            <div key={rIdx} className="grid grid-cols-3 gap-2 items-stretch">
              <div className="flex flex-col gap-2">
                {row.leftStack.map((item) => (
                  <CircularMiniCard key={item.id} item={item} />
                ))}
              </div>
              <div className="flex flex-col gap-2">
                {row.midStack.map((item) => (
                  <CircularMiniCard key={item.id} item={item} />
                ))}
              </div>
              <div>
                <CircularHeroCard item={row.hero} tall />
              </div>
            </div>
          );
        }
        if (row.hero) {
          return (
            <div key={rIdx} className="grid grid-cols-2 gap-2 items-stretch">
              <div className="flex flex-col gap-2">
                {row.leftStack.map((item) => (
                  <CircularMiniCard key={item.id} item={item} />
                ))}
              </div>
              <div>
                <CircularHeroCard item={row.hero} tall />
              </div>
            </div>
          );
        }
        if (row.midStack.length > 0) {
          return (
            <div key={rIdx} className="grid grid-cols-2 gap-2">
              {[...row.leftStack, ...row.midStack].map((item) => (
                <CircularMiniCard key={item.id} item={item} />
              ))}
            </div>
          );
        }
        return (
          <div
            key={rIdx}
            className={`grid gap-2 ${row.leftStack.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}
          >
            {row.leftStack.map((item) => (
              <CircularMiniCard key={item.id} item={item} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export default function FlyerPreview({ flyer }: FlyerPreviewProps) {
  if (isCircularLayout(flyer.layoutId)) {
    return <CircularLayouts flyer={flyer} />;
  }

  const preset = EVENT_PRESETS.find((p) => p.id === flyer.presetId) || EVENT_PRESETS[0];
  const wordArt = WORD_ART_STYLES.find((w) => w.id === flyer.wordArtStyleId) || WORD_ART_STYLES[0];
  const logo = STORE_LOGOS[flyer.logoVariant] || STORE_LOGOS.parrot;

  const isLandscape = flyer.orientation === "landscape";
  const isSquare = flyer.orientation === "square";

  const printPageRule = isLandscape
    ? "@media print { @page { size: letter landscape; margin: 0.25in; } }"
    : isSquare
      ? "@media print { @page { size: 8.5in 8.5in; margin: 0.2in; } }"
      : "@media print { @page { size: letter portrait; margin: 0.25in; } }";

  function renderBrandAndBanner(pageIndex: number, totalPages: number, isSlide = false) {
    const bannerHeight = isSquare
      ? "h-20 sm:h-24"
      : isLandscape
        ? "h-24 sm:h-28"
        : "h-24 sm:h-28";

    return (
      <>
        <div className="bg-[#0D47A1] text-white px-4 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src={logo.src}
              alt="Central Pet Inc."
              crossOrigin="anonymous"
              className="h-9 w-auto object-contain bg-white rounded px-1 py-0.5"
            />
            <div>
              <div className="text-base font-black tracking-tight leading-tight">
                CENTRAL PET INC.
              </div>
              <div className="text-[11px] font-semibold text-[#99D5CF]">
                Scarborough&apos;s Pet &amp; Aquarium Specialists • {STORE_INFO.phone}
              </div>
            </div>
          </div>
          <div className="text-right flex items-center gap-2">
            {flyer.dateRange && (
              <div className="inline-block bg-[#FBC02D] text-[#111827] font-black text-xs px-2.5 py-0.5 rounded-full uppercase">
                {flyer.dateRange}
              </div>
            )}
            {totalPages > 1 && (
              <div className="inline-block bg-white/15 text-white font-extrabold text-xs px-2 py-0.5 rounded-full">
                {isSlide ? "Slide" : "Page"} {pageIndex + 1} / {totalPages}
              </div>
            )}
          </div>
        </div>

        {/* Full hero banner on Page 1 (and on every 1:1 Social slide); compact strip on Page 2+ */}
        {(pageIndex === 0 || isSlide) &&
          (flyer.eventMode === "preset" ? (
            <div className="relative bg-slate-900 overflow-hidden">
              <img
                src={preset.bannerSvg}
                alt={preset.label}
                crossOrigin="anonymous"
                className={`w-full ${bannerHeight} object-cover`}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/40 to-black/30 flex items-center justify-center px-4 text-center">
                <h1
                  className={`${
                    isSquare ? "text-2xl sm:text-3xl" : "text-2xl sm:text-4xl"
                  } font-black uppercase tracking-tight text-white drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)]`}
                >
                  {flyer.presetTitle?.trim() || preset.label}
                </h1>
              </div>
              {flyer.subtitle && (
                <div
                  className="relative z-10 text-center py-1 px-3 text-xs sm:text-sm font-extrabold text-white"
                  style={{ backgroundColor: preset.accentColor }}
                >
                  {flyer.subtitle}
                </div>
              )}
            </div>
          ) : (
            <div
              className={`relative px-5 ${
                isSquare ? "py-3.5" : "py-4"
              } text-center bg-gradient-to-r ${wordArt.bgClass} overflow-hidden`}
            >
              <img
                src={wordArt.framePng}
                alt=""
                aria-hidden="true"
                crossOrigin="anonymous"
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              />
              <div className="relative z-10">
                <h1
                  className={`${
                    isSquare ? "text-2xl sm:text-3xl" : "text-2xl sm:text-4xl"
                  } font-black leading-tight ${wordArt.textClass}`}
                >
                  {flyer.customTitle || "CENTRAL PET MEGA SALE"}
                </h1>
                {flyer.subtitle && (
                  <div
                    className={`inline-block mt-1.5 px-3 py-0.5 rounded-full text-xs sm:text-sm font-extrabold ${wordArt.subtitleClass}`}
                  >
                    {flyer.subtitle}
                  </div>
                )}
              </div>
            </div>
          ))}
      </>
    );
  }

  function renderFooter() {
    return (
      <div className="bg-[#111827] text-white px-4 py-2 text-[11px]">
        <div className="grid grid-cols-2 gap-2 pb-1.5 border-b border-slate-700">
          {STORE_INFO.locations.map((loc) => (
            <div key={loc.name} className="flex items-start gap-1.5">
              <img
                src="/assets/icons/icon-location-pin-v2.png"
                alt=""
                crossOrigin="anonymous"
                className="w-4 h-4 object-contain mt-0.5 shrink-0"
              />
              <div>
                <div className="font-extrabold text-[#FBC02D] leading-tight">{loc.name}</div>
                <div className="text-slate-200 leading-tight">{loc.address}</div>
                <div className="text-slate-400 text-[10px] leading-tight">{loc.hours}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-300">
          <span className="font-bold text-white">
            Call {STORE_INFO.phone} • {STORE_INFO.website}
          </span>
          <span>
            {flyer.promoNote ||
              "Prices in CAD. While supplies last. In-store & local pickup. Central Pet Inc."}
          </span>
        </div>
      </div>
    );
  }

  // 1:1 SQUARE SOCIAL: Auto-paginate into clean, non-clipped square slides
  if (isSquare) {
    const itemsPerSlide =
      flyer.layoutId === "spotlight"
        ? 1
        : flyer.layoutId === "feature-cards"
          ? 4
          : flyer.layoutId === "dynamic-circular"
            ? 5
            : flyer.layoutId === "category-flyer"
              ? 6
              : 9;
    const slides = flyer.items.length > 0 ? chunkArray(flyer.items, itemsPerSlide) : [[]];

    return (
      <div className="space-y-6">
        <style>{printPageRule}</style>
        {slides.map((slideItems, sIdx) => {
          const colsClass =
            slideItems.length <= 1
              ? "grid-cols-1"
              : slideItems.length <= 4
                ? "grid-cols-2"
                : "grid-cols-3";
          const imgHeightClass =
            slideItems.length <= 1
              ? "h-60"
              : slideItems.length <= 4
                ? "h-32"
                : slideItems.length <= 6
                  ? "h-28"
                  : "h-20";

          return (
            <div
              key={sIdx}
              className="flyer-sheet print-only-container flyer-slide-break mx-auto w-full max-w-[760px] min-h-[760px] bg-white text-[#111827] shadow-2xl border border-slate-300 rounded-xl overflow-hidden flex flex-col"
            >
              {renderBrandAndBanner(sIdx, slides.length, true)}
              <div className="p-2.5 flex-1 bg-white flex flex-col justify-center">
                {slideItems.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 font-bold text-lg border-2 border-dashed border-slate-200 rounded-xl">
                    Add products in Step 2 to see your live 1:1 square preview here.
                  </div>
                ) : flyer.layoutId === "dynamic-circular" ? (
                  <DynamicCircularGrid items={slideItems} isLandscape={false} />
                ) : (
                  <div className={`grid ${colsClass} gap-2`}>
                    {slideItems.map((item) => (
                      <div
                        key={item.id}
                        className="flyer-card-avoid-break border border-slate-200 rounded-xl p-2 flex flex-col bg-white shadow-sm"
                      >
                        <ProductImage item={item} className={`w-full ${imgHeightClass} mb-1`} />
                        <div className="text-[10px] font-bold uppercase text-slate-500 truncate">
                          {item.brand} • {item.category}
                        </div>
                        <h4
                          className={`${
                            slideItems.length <= 4 ? "text-[13px]" : "text-[11px]"
                          } font-extrabold text-[#111827] leading-[1.18] break-words`}
                        >
                          {formatFlyerCardText(item.title, item.sizeOrSpec, 46).title}
                        </h4>
                        <PriceBlock
                          item={item}
                          large={slideItems.length === 1}
                          compact={slideItems.length >= 6}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {renderFooter()}
            </div>
          );
        })}
      </div>
    );
  }

  // PORTRAIT (8.5x11) & LANDSCAPE (11x8.5) — Auto-paginate cleanly for 50+ items too!
  const sheetWidthClass = isLandscape ? "max-w-[1056px]" : "max-w-[816px]";

  const itemsPerPage =
    flyer.layoutId === "spotlight"
      ? 1
      : flyer.layoutId === "feature-cards"
        ? 6
        : flyer.layoutId === "dynamic-circular"
          ? isLandscape
            ? 8
            : 7
          : flyer.layoutId === "category-flyer"
            ? isLandscape
              ? 16
              : 15
            : isLandscape
              ? 25
              : 24;

  const pages =
    flyer.items.length > 0
      ? flyer.layoutId === "spotlight"
        ? chunkArray(flyer.items, 1)
        : chunkArray(
            flyer.items,
            Math.ceil(flyer.items.length / Math.ceil(flyer.items.length / itemsPerPage))
          )
      : [[]];

  const featureCols = isLandscape ? "grid-cols-3" : "grid-cols-2";
  const categoryCols = isLandscape ? "grid-cols-4" : "grid-cols-3";
  const megaCols = isLandscape
    ? "grid-cols-5"
    : flyer.items.length > 18
      ? "grid-cols-4"
      : "grid-cols-3";

  return (
    <div className="space-y-6">
      <style>{printPageRule}</style>
      {pages.map((pageItems, pIdx) => {
        const groupedByCategory = pageItems.reduce<Record<string, FlyerItem[]>>((acc, item) => {
          const key = item.category || "Other";
          if (!acc[key]) acc[key] = [];
          acc[key].push(item);
          return acc;
        }, {});

        return (
          <div
            key={pIdx}
            className={`flyer-sheet print-only-container flyer-slide-break mx-auto w-full ${sheetWidthClass} bg-white text-[#111827] shadow-2xl border border-slate-300 rounded-xl overflow-hidden flex flex-col`}
          >
            {renderBrandAndBanner(pIdx, pages.length, false)}

            <div className="p-2.5 sm:p-3 flex-1 bg-white">
              {pageItems.length === 0 ? (
                <div className="py-16 text-center text-slate-400 font-bold text-lg border-2 border-dashed border-slate-200 rounded-xl">
                  Add products in Step 2 to see your live flyer preview here.
                </div>
              ) : flyer.layoutId === "spotlight" ? (
                (() => {
                  const item = pageItems[0];
                  const { hasDiscount, percentOff } = calcItemPricing(
                    item.regularPrice,
                    item.salePrice
                  );
                  return (
                    <div className="flyer-card-avoid-break grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center border-4 border-[#1565C0] rounded-2xl p-3 bg-gradient-to-br from-white to-sky-50">
                      <div className="bg-white rounded-xl p-2.5 border border-slate-200 flex items-center justify-center min-h-[240px]">
                        <ProductImage item={item} className="w-full max-h-[290px]" />
                      </div>
                      <div className="flex flex-col h-full">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="inline-block w-fit px-3 py-1 rounded-full bg-[#1565C0] text-white text-xs font-extrabold uppercase">
                            {item.brand} • {item.category}
                          </span>
                          <div className="relative w-[72px] h-[72px] shrink-0 flex items-center justify-center">
                            <img
                              src="/assets/badges/badge-starburst-red.svg"
                              alt="Sale"
                              crossOrigin="anonymous"
                              className="w-full h-full object-contain"
                            />
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white font-black uppercase leading-none text-center">
                              {hasDiscount ? (
                                <>
                                  <span className="text-base">{percentOff}%</span>
                                  <span className="text-[10px] tracking-wide mt-0.5">OFF</span>
                                </>
                              ) : (
                                <span className="text-xs tracking-wide">SALE</span>
                              )}
                            </div>
                          </div>
                        </div>
                        {(() => {
                          const { title, subtitle } = formatFlyerCardText(item.title, item.sizeOrSpec, 76);
                          return (
                            <>
                              <h2 className="text-2xl sm:text-3xl font-black text-[#111827] leading-tight">
                                {title}
                              </h2>
                              {subtitle && (
                                <p className="text-sm font-bold text-[#1565C0] mt-1">{subtitle}</p>
                              )}
                            </>
                          );
                        })()}
                        {item.highlights && item.highlights.length > 0 && (
                          <ul className="mt-2.5 space-y-1 text-sm font-medium text-slate-700 list-disc pl-5">
                            {item.highlights.slice(0, 4).map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        )}
                        <div className="mt-3 pt-2.5 border-t-2 border-slate-200">
                          <PriceBlock item={item} large />
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : flyer.layoutId === "dynamic-circular" ? (
                <DynamicCircularGrid items={pageItems} isLandscape={isLandscape} />
              ) : flyer.layoutId === "feature-cards" ? (
                <div className={`grid ${featureCols} gap-2`}>
                  {pageItems.map((item) => (
                    <div
                      key={item.id}
                      className="flyer-card-avoid-break border-2 border-slate-200 rounded-xl p-2.5 flex flex-col bg-white shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-sky-100 text-[#0D47A1]">
                          {item.category}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 truncate ml-2">
                          {item.brand}
                        </span>
                      </div>
                      <ProductImage
                        item={item}
                        className={`w-full ${isLandscape ? "h-32" : "h-36"} mb-1`}
                      />
                      {(() => {
                        const { title, subtitle } = formatFlyerCardText(item.title, item.sizeOrSpec, 50);
                        return (
                          <>
                            <h3 className="text-[13px] font-extrabold text-[#111827] leading-[1.18] break-words">
                              {title}
                            </h3>
                            {subtitle && (
                              <p className="text-[11px] font-semibold text-slate-500 mt-0.5 leading-snug break-words">
                                {subtitle}
                              </p>
                            )}
                          </>
                        );
                      })()}
                      <PriceBlock item={item} />
                    </div>
                  ))}
                </div>
              ) : flyer.layoutId === "category-flyer" ? (
                <div className="space-y-2">
                  {Object.entries(groupedByCategory).map(([category, catItems]) => (
                    <div key={category}>
                      <div className="flex items-center gap-2 bg-[#1565C0] text-white px-2.5 py-1 rounded-lg mb-1.5">
                        <img
                          src={CATEGORY_ICONS[category] || CATEGORY_ICONS.Other}
                          alt=""
                          crossOrigin="anonymous"
                          className="w-5 h-5 object-contain bg-white rounded-full p-0.5"
                        />
                        <h3 className="text-xs font-black uppercase tracking-wide">
                          {category} Specials
                        </h3>
                      </div>
                      <div className={`grid ${categoryCols} gap-1.5`}>
                        {catItems.map((item) => (
                          <div
                            key={item.id}
                            className="flyer-card-avoid-break border border-slate-200 rounded-lg p-1.5 flex flex-col bg-white"
                          >
                            <ProductImage item={item} className="w-full h-24 mb-1" />
                            <div className="text-[10px] font-bold uppercase text-slate-500 truncate">
                              {item.brand}
                            </div>
                            {(() => {
                              const { title, subtitle } = formatFlyerCardText(item.title, item.sizeOrSpec, 44);
                              return (
                                <>
                                  <h4 className="text-[11px] font-extrabold text-[#111827] leading-[1.16] break-words">
                                    {title}
                                  </h4>
                                  {subtitle && (
                                    <div className="text-[9.5px] font-semibold text-slate-600 leading-snug break-words mt-0.5">
                                      {subtitle}
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                            <PriceBlock item={item} compact />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`grid ${megaCols} gap-1.5`}>
                  {pageItems.map((item) => {
                    const { reg, sale, hasDiscount, percentOff } = calcItemPricing(
                      item.regularPrice,
                      item.salePrice
                    );
                    return (
                      <div
                        key={item.id}
                        className="flyer-card-avoid-break border border-slate-300 rounded-lg p-1.5 flex flex-col bg-white"
                      >
                        <div className="flex items-center justify-between gap-1 mb-0.5 min-h-[16px]">
                          <span className="text-[9px] font-bold uppercase text-slate-500 truncate">
                            {item.brand}
                          </span>
                          {hasDiscount && (
                            <span className="shrink-0 bg-[#C62828] text-white text-[10px] font-black px-1.5 py-0.5 rounded leading-none">
                              -{percentOff}%
                            </span>
                          )}
                        </div>
                        <ProductImage item={item} className="w-full h-20 mb-1" />
                        <h4 className="text-[10.5px] font-extrabold text-[#111827] leading-[1.15] break-words">
                          {formatFlyerCardText(item.title, item.sizeOrSpec, 42).title}
                        </h4>
                        <div className="mt-auto pt-1 flex items-baseline justify-between gap-1">
                          {hasDiscount && (
                            <span className="text-[10px] text-slate-500 line-through">
                              {formatCad(reg)}
                            </span>
                          )}
                          <span className="text-sm font-black text-[#C62828] ml-auto">
                            {formatCad(sale > 0 ? sale : reg)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {renderFooter()}
          </div>
        );
      })}
    </div>
  );
}

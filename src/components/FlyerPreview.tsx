"use client";

import {
  CATEGORY_ICONS,
  EVENT_PRESETS,
  STORE_INFO,
  STORE_LOGOS,
  WORD_ART_STYLES,
} from "@/lib/events-and-assets";
import { calcItemPricing, formatCad } from "@/lib/catalog";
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
        className={`${className} object-contain mix-blend-multiply`}
      />
    );
  }
  const fallbackIcon = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Other;
  return (
    <div className={`${className} flex flex-col items-center justify-center bg-slate-50 rounded-lg p-2`}>
      <img src={fallbackIcon} alt={item.category} className="w-12 h-12 object-contain opacity-95" />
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
            SAVE {formatCad(savings)} ({percentOff}%)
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

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export default function FlyerPreview({ flyer }: FlyerPreviewProps) {
  const preset = EVENT_PRESETS.find((p) => p.id === flyer.presetId) || EVENT_PRESETS[0];
  const wordArt = WORD_ART_STYLES.find((w) => w.id === flyer.wordArtStyleId) || WORD_ART_STYLES[0];
  const logo = STORE_LOGOS[flyer.logoVariant] || STORE_LOGOS.parrot;

  const isLandscape = flyer.orientation === "landscape";
  const isSquare = flyer.orientation === "square";

  // Dynamic @page rule so browser Print / Save PDF matches chosen shape cleanly
  const printPageRule = isLandscape
    ? "@media print { @page { size: letter landscape; margin: 0.25in; } }"
    : isSquare
      ? "@media print { @page { size: 8.5in 8.5in; margin: 0.2in; } }"
      : "@media print { @page { size: letter portrait; margin: 0.25in; } }";

  function renderBrandAndBanner(slideIndex?: number, totalSlides?: number) {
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
            {typeof slideIndex === "number" && typeof totalSlides === "number" && totalSlides > 1 && (
              <div className="inline-block bg-white/15 text-white font-extrabold text-xs px-2 py-0.5 rounded-full">
                Slide {slideIndex + 1} / {totalSlides}
              </div>
            )}
          </div>
        </div>

        {flyer.eventMode === "preset" ? (
          <div className="relative bg-slate-900 overflow-hidden">
            <img
              src={preset.bannerSvg}
              alt={preset.label}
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
        )}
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
              ? "h-56"
              : slideItems.length <= 4
                ? "h-28"
                : slideItems.length <= 6
                  ? "h-24"
                  : "h-16";

          return (
            <div
              key={sIdx}
              className="flyer-sheet print-only-container flyer-slide-break mx-auto w-full max-w-[760px] min-h-[760px] bg-white text-[#111827] shadow-2xl border border-slate-300 rounded-xl overflow-hidden flex flex-col"
            >
              {renderBrandAndBanner(sIdx, slides.length)}
              <div className="p-3.5 flex-1 bg-white flex flex-col justify-center">
                {slideItems.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 font-bold text-lg border-2 border-dashed border-slate-200 rounded-xl">
                    Add products in Step 2 to see your live 1:1 square preview here.
                  </div>
                ) : (
                  <div className={`grid ${colsClass} gap-2.5`}>
                    {slideItems.map((item) => (
                      <div
                        key={item.id}
                        className="flyer-card-avoid-break border border-slate-200 rounded-xl p-2.5 flex flex-col bg-white shadow-sm"
                      >
                        <ProductImage item={item} className={`w-full ${imgHeightClass} mb-1.5`} />
                        <div className="text-[10px] font-bold uppercase text-slate-500 truncate">
                          {item.brand} • {item.category}
                        </div>
                        <h4
                          className={`${
                            slideItems.length <= 4 ? "text-sm" : "text-xs"
                          } font-extrabold text-[#111827] leading-snug line-clamp-2`}
                        >
                          {item.title}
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

  // PORTRAIT (8.5x11) & LANDSCAPE (11x8.5)
  const sheetWidthClass = isLandscape ? "max-w-[1056px]" : "max-w-[816px]";

  const groupedByCategory = flyer.items.reduce<Record<string, FlyerItem[]>>((acc, item) => {
    const key = item.category || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const featureCols = isLandscape ? "grid-cols-3" : "grid-cols-2";
  const categoryCols = isLandscape ? "grid-cols-4" : "grid-cols-3";
  const megaCols = isLandscape
    ? "grid-cols-5"
    : flyer.items.length > 24
      ? "grid-cols-4"
      : "grid-cols-3";

  return (
    <>
      <style>{printPageRule}</style>
      <div
        className={`flyer-sheet print-only-container mx-auto w-full ${sheetWidthClass} bg-white text-[#111827] shadow-2xl border border-slate-300 rounded-xl overflow-hidden flex flex-col`}
      >
        {renderBrandAndBanner()}

        <div className="p-3.5 sm:p-4 flex-1 bg-white">
          {flyer.items.length === 0 ? (
            <div className="py-16 text-center text-slate-400 font-bold text-lg border-2 border-dashed border-slate-200 rounded-xl">
              Add products in Step 2 to see your live flyer preview here.
            </div>
          ) : flyer.layoutId === "spotlight" ? (
            (() => {
              const item = flyer.items[0];
              return (
                <div className="flyer-card-avoid-break grid grid-cols-1 sm:grid-cols-2 gap-5 items-center border-4 border-[#1565C0] rounded-2xl p-4 bg-gradient-to-br from-white to-sky-50">
                  <div className="relative bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-center min-h-[240px]">
                    <img
                      src="/assets/badges/badge-starburst-red.svg"
                      alt="Sale"
                      className="w-16 h-16 absolute -top-3 -right-3"
                    />
                    <ProductImage item={item} className="w-full max-h-[260px]" />
                  </div>
                  <div className="flex flex-col h-full">
                    <span className="inline-block w-fit px-3 py-1 rounded-full bg-[#1565C0] text-white text-xs font-extrabold uppercase mb-2">
                      {item.brand} • {item.category}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#111827] leading-tight">
                      {item.title}
                    </h2>
                    {item.sizeOrSpec && (
                      <p className="text-sm font-bold text-[#1565C0] mt-1">{item.sizeOrSpec}</p>
                    )}
                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1 text-sm font-medium text-slate-700 list-disc pl-5">
                        {item.highlights.slice(0, 4).map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 pt-3 border-t-2 border-slate-200">
                      <PriceBlock item={item} large />
                    </div>
                  </div>
                </div>
              );
            })()
          ) : flyer.layoutId === "feature-cards" ? (
            <div className={`grid ${featureCols} gap-3`}>
              {flyer.items.map((item) => (
                <div
                  key={item.id}
                  className="flyer-card-avoid-break border-2 border-slate-200 rounded-xl p-3 flex flex-col bg-white shadow-sm"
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
                    className={`w-full ${isLandscape ? "h-28" : "h-32"} mb-1.5`}
                  />
                  <h3 className="text-sm font-extrabold text-[#111827] leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                  {item.sizeOrSpec && (
                    <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                      {item.sizeOrSpec}
                    </p>
                  )}
                  <PriceBlock item={item} />
                </div>
              ))}
            </div>
          ) : flyer.layoutId === "category-flyer" ? (
            <div className="space-y-3">
              {Object.entries(groupedByCategory).map(([category, catItems]) => (
                <div key={category}>
                  <div className="flex items-center gap-2 bg-[#1565C0] text-white px-3 py-1 rounded-lg mb-2">
                    <img
                      src={CATEGORY_ICONS[category] || CATEGORY_ICONS.Other}
                      alt=""
                      className="w-5 h-5 object-contain bg-white rounded-full p-0.5"
                    />
                    <h3 className="text-xs font-black uppercase tracking-wide">
                      {category} Specials
                    </h3>
                  </div>
                  <div className={`grid ${categoryCols} gap-2`}>
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className="flyer-card-avoid-break border border-slate-200 rounded-lg p-2 flex flex-col bg-white"
                      >
                        <ProductImage item={item} className="w-full h-20 mb-1" />
                        <div className="text-[10px] font-bold uppercase text-slate-500 truncate">
                          {item.brand}
                        </div>
                        <h4 className="text-xs font-extrabold text-[#111827] leading-snug line-clamp-2">
                          {item.title}
                        </h4>
                        <PriceBlock item={item} compact />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={`grid ${megaCols} gap-2`}>
              {flyer.items.map((item) => {
                const { reg, sale, hasDiscount, percentOff } = calcItemPricing(
                  item.regularPrice,
                  item.salePrice
                );
                return (
                  <div
                    key={item.id}
                    className="flyer-card-avoid-break border border-slate-300 rounded-lg p-2 flex flex-col bg-white relative"
                  >
                    {hasDiscount && (
                      <span className="absolute top-1 right-1 bg-[#C62828] text-white text-[10px] font-black px-1.5 py-0.5 rounded">
                        -{percentOff}%
                      </span>
                    )}
                    <ProductImage item={item} className="w-full h-16 mb-1" />
                    <h4 className="text-[11px] font-extrabold text-[#111827] leading-tight line-clamp-2">
                      {item.title}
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
    </>
  );
}

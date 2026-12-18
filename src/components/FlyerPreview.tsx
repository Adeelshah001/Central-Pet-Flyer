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
        className={`${className} object-contain`}
      />
    );
  }
  const fallbackIcon = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Other;
  return (
    <div className={`${className} flex flex-col items-center justify-center bg-slate-50 rounded-lg p-3`}>
      <img src={fallbackIcon} alt={item.category} className="w-16 h-16 object-contain opacity-90" />
      <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mt-1">
        {item.category}
      </span>
    </div>
  );
}

function PriceBlock({ item, large = false }: { item: FlyerItem; large?: boolean }) {
  const { reg, sale, hasDiscount, savings, percentOff } = calcItemPricing(
    item.regularPrice,
    item.salePrice
  );

  return (
    <div className="mt-auto pt-2">
      {hasDiscount && (
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className={`${large ? "text-base" : "text-xs"} font-bold text-slate-500 line-through`}>
            WAS {formatCad(reg)}
          </span>
          <span
            className={`${
              large ? "text-sm px-2.5 py-1" : "text-[11px] px-1.5 py-0.5"
            } rounded-full bg-[#FBC02D] text-[#111827] font-black uppercase`}
          >
            SAVE {formatCad(savings)} ({percentOff}% OFF)
          </span>
        </div>
      )}
      <div className="flex items-baseline gap-1.5">
        <span className={`${large ? "text-sm" : "text-[10px]"} font-extrabold uppercase text-[#C62828]`}>
          NOW ONLY
        </span>
        <span
          className={`${
            large ? "text-4xl" : "text-2xl"
          } font-black text-[#C62828] leading-none tracking-tight`}
        >
          {formatCad(sale > 0 ? sale : reg)}
        </span>
      </div>
    </div>
  );
}

export default function FlyerPreview({ flyer }: FlyerPreviewProps) {
  const preset = EVENT_PRESETS.find((p) => p.id === flyer.presetId) || EVENT_PRESETS[0];
  const wordArt = WORD_ART_STYLES.find((w) => w.id === flyer.wordArtStyleId) || WORD_ART_STYLES[0];
  const logo = STORE_LOGOS[flyer.logoVariant] || STORE_LOGOS.parrot;

  const sheetWidthClass =
    flyer.orientation === "landscape"
      ? "max-w-[1056px]"
      : flyer.orientation === "square"
        ? "max-w-[820px] aspect-square"
        : "max-w-[816px]";

  // Group items by category for Category Flyer layout
  const groupedByCategory = flyer.items.reduce<Record<string, FlyerItem[]>>((acc, item) => {
    const key = item.category || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const megaCols =
    flyer.orientation === "landscape"
      ? "grid-cols-5"
      : flyer.items.length > 24
        ? "grid-cols-4"
        : "grid-cols-3";

  return (
    <div
      className={`flyer-sheet print-only-container mx-auto w-full ${sheetWidthClass} bg-white text-[#111827] shadow-2xl border border-slate-300 rounded-xl overflow-hidden flex flex-col`}
    >
      {/* Top Brand Strip (Always English) */}
      <div className="bg-[#0D47A1] text-white px-5 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={logo.src}
            alt="Central Pet Inc."
            className="h-12 w-auto object-contain bg-white rounded-md px-1.5 py-0.5"
          />
          <div>
            <div className="text-lg font-black tracking-tight leading-tight">
              CENTRAL PET INC.
            </div>
            <div className="text-xs font-semibold text-[#99D5CF]">
              Scarborough&apos;s Pet &amp; Aquarium Specialists • {STORE_INFO.phone}
            </div>
          </div>
        </div>
        <div className="text-right">
          {flyer.dateRange && (
            <div className="inline-block bg-[#FBC02D] text-[#111827] font-black text-xs sm:text-sm px-3 py-1 rounded-full uppercase">
              {flyer.dateRange}
            </div>
          )}
          <div className="text-[11px] font-semibold text-sky-100 mt-0.5">
            In-Store &amp; Pickup • {STORE_INFO.website}
          </div>
        </div>
      </div>

      {/* Event Banner or Custom Word-Art Header */}
      {flyer.eventMode === "preset" ? (
        <div className="relative bg-slate-900">
          <img
            src={preset.bannerSvg}
            alt={preset.label}
            className="w-full h-36 sm:h-44 object-cover"
          />
          {flyer.subtitle && (
            <div
              className="text-center py-1.5 px-4 text-sm sm:text-base font-extrabold text-white"
              style={{ backgroundColor: preset.accentColor }}
            >
              {flyer.subtitle}
            </div>
          )}
        </div>
      ) : (
        <div
          className={`relative px-6 py-7 text-center bg-gradient-to-r ${wordArt.bgClass} overflow-hidden`}
        >
          <img
            src={wordArt.framePng}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
          />
          <div className="relative z-10">
            <h1 className={`text-3xl sm:text-5xl font-black leading-tight ${wordArt.textClass}`}>
              {flyer.customTitle || "CENTRAL PET MEGA SALE"}
            </h1>
            {flyer.subtitle && (
              <div
                className={`inline-block mt-2.5 px-4 py-1 rounded-full text-sm sm:text-base font-extrabold ${wordArt.subtitleClass}`}
              >
                {flyer.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Product Body */}
      <div className="p-4 sm:p-5 flex-1 bg-white">
        {flyer.items.length === 0 ? (
          <div className="py-16 text-center text-slate-400 font-bold text-lg border-2 border-dashed border-slate-200 rounded-xl">
            Add products in Step 2 to see your live flyer preview here.
          </div>
        ) : flyer.layoutId === "spotlight" ? (
          /* 1-Item Spotlight Poster */
          (() => {
            const item = flyer.items[0];
            return (
              <div className="flyer-card-avoid-break grid grid-cols-1 sm:grid-cols-2 gap-6 items-center border-4 border-[#1565C0] rounded-2xl p-5 bg-gradient-to-br from-white to-sky-50">
                <div className="relative bg-white rounded-xl p-4 border border-slate-200 flex items-center justify-center min-h-[260px]">
                  <img
                    src="/assets/badges/badge-starburst-red.svg"
                    alt="Sale"
                    className="w-20 h-20 absolute -top-4 -right-4"
                  />
                  <ProductImage item={item} className="w-full max-h-[280px]" />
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
                    <ul className="mt-3 space-y-1.5 text-sm font-medium text-slate-700 list-disc pl-5">
                      {item.highlights.slice(0, 4).map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-5 pt-4 border-t-2 border-slate-200">
                    <PriceBlock item={item} large />
                  </div>
                </div>
              </div>
            );
          })()
        ) : flyer.layoutId === "feature-cards" ? (
          /* 2–6 Item Feature Cards */
          <div className="grid grid-cols-2 gap-4">
            {flyer.items.map((item) => (
              <div
                key={item.id}
                className="flyer-card-avoid-break border-2 border-slate-200 rounded-xl p-3.5 flex flex-col bg-white shadow-sm"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-sky-100 text-[#0D47A1]">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">{item.brand}</span>
                </div>
                <ProductImage item={item} className="w-full h-36 mb-2" />
                <h3 className="text-base font-extrabold text-[#111827] leading-snug line-clamp-2">
                  {item.title}
                </h3>
                {item.sizeOrSpec && (
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">{item.sizeOrSpec}</p>
                )}
                <PriceBlock item={item} />
              </div>
            ))}
          </div>
        ) : flyer.layoutId === "category-flyer" ? (
          /* 7–16 Item Category Flyer (Big Al's Style) */
          <div className="space-y-4">
            {Object.entries(groupedByCategory).map(([category, catItems]) => (
              <div key={category}>
                <div className="flex items-center gap-2 bg-[#1565C0] text-white px-3 py-1.5 rounded-lg mb-2.5">
                  <img
                    src={CATEGORY_ICONS[category] || CATEGORY_ICONS.Other}
                    alt=""
                    className="w-6 h-6 object-contain bg-white rounded-full p-0.5"
                  />
                  <h3 className="text-sm font-black uppercase tracking-wide">{category} Specials</h3>
                </div>
                <div
                  className={`grid ${
                    flyer.orientation === "landscape" ? "grid-cols-4" : "grid-cols-3"
                  } gap-2.5`}
                >
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      className="flyer-card-avoid-break border border-slate-200 rounded-lg p-2.5 flex flex-col bg-white"
                    >
                      <ProductImage item={item} className="w-full h-24 mb-1.5" />
                      <div className="text-[10px] font-bold uppercase text-slate-500 truncate">
                        {item.brand}
                      </div>
                      <h4 className="text-xs font-extrabold text-[#111827] leading-snug line-clamp-2">
                        {item.title}
                      </h4>
                      <PriceBlock item={item} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* 17–50 Item Black Friday Mega Grid */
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
                    <span className="absolute top-1.5 right-1.5 bg-[#C62828] text-white text-[10px] font-black px-1.5 py-0.5 rounded">
                      -{percentOff}%
                    </span>
                  )}
                  <ProductImage item={item} className="w-full h-20 mb-1" />
                  <h4 className="text-[11px] font-extrabold text-[#111827] leading-tight line-clamp-2">
                    {item.title}
                  </h4>
                  <div className="mt-auto pt-1 flex items-baseline justify-between gap-1">
                    {hasDiscount && (
                      <span className="text-[10px] text-slate-500 line-through">
                        {formatCad(reg)}
                      </span>
                    )}
                    <span className="text-base font-black text-[#C62828] ml-auto">
                      {formatCad(sale > 0 ? sale : reg)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Store Locations & Footer (Always English) */}
      <div className="bg-[#111827] text-white px-5 py-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-2 border-b border-slate-700">
          {STORE_INFO.locations.map((loc) => (
            <div key={loc.name} className="flex items-start gap-2">
              <img
                src="/assets/icons/icon-location-pin-v2.png"
                alt=""
                className="w-5 h-5 object-contain mt-0.5 shrink-0"
              />
              <div>
                <div className="font-extrabold text-[#FBC02D]">{loc.name}</div>
                <div className="text-slate-200">{loc.address}</div>
                <div className="text-slate-400 text-[11px]">{loc.hours}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <span className="font-bold text-white">
            Call {STORE_INFO.phone} • {STORE_INFO.website}
          </span>
          <span>
            {flyer.promoNote ||
              "Prices in CAD. While supplies last. In-store & local pickup. Central Pet Inc."}
          </span>
        </div>
      </div>
    </div>
  );
}

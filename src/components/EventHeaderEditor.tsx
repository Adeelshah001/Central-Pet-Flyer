"use client";

import { Check, Sparkles } from "lucide-react";
import { CIRCULAR_THEME_OPTIONS } from "@/lib/circular-theme";
import { EVENT_PRESETS, WORD_ART_STYLES } from "@/lib/events-and-assets";
import { t } from "@/lib/i18n";
import type { CircularThemeId, FlyerDocument, UiLang } from "@/lib/types";

interface EventHeaderEditorProps {
  flyer: FlyerDocument;
  lang: UiLang;
  dark: boolean;
  compact?: boolean;
  onUpdateFlyer: (updater: (prev: FlyerDocument) => FlyerDocument) => void;
}

export default function EventHeaderEditor({
  flyer,
  lang,
  dark,
  compact = false,
  onUpdateFlyer,
}: EventHeaderEditorProps) {
  const copy = t(lang);
  const inputBg = dark
    ? "bg-slate-800 border-slate-700 text-white"
    : "bg-slate-50 border-slate-300 text-slate-900";
  const activeHeaderTheme: CircularThemeId = flyer.headerThemeId || "auto";

  return (
    <div className={compact ? "space-y-4" : "space-y-6"}>
      {/* Event Mode Toggle */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onUpdateFlyer((p) => ({ ...p, eventMode: "preset" }))}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-sm sm:text-base border-2 cursor-pointer ${
            flyer.eventMode === "preset"
              ? "bg-[#1565C0] border-[#1565C0] text-white"
              : "border-slate-300 dark:border-slate-700"
          }`}
        >
          {copy.presetTab}
        </button>
        <button
          type="button"
          onClick={() => onUpdateFlyer((p) => ({ ...p, eventMode: "custom" }))}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-sm sm:text-base border-2 cursor-pointer flex items-center gap-2 ${
            flyer.eventMode === "custom"
              ? "bg-[#C62828] border-[#C62828] text-white"
              : "border-slate-300 dark:border-slate-700"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          {copy.customTab}
        </button>
      </div>

      {/* Event Preset Picker or Custom Word Art */}
      {flyer.eventMode === "preset" ? (
        compact ? (
          <div>
            <label className="block font-bold text-sm mb-1">{copy.presetTab}</label>
            <select
              value={flyer.presetId}
              onChange={(e) => {
                const preset = EVENT_PRESETS.find((p) => p.id === e.target.value);
                if (!preset) return;
                onUpdateFlyer((p) => ({
                  ...p,
                  presetId: preset.id,
                  presetTitle: preset.label,
                  subtitle: preset.defaultSubtitle,
                }));
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-base font-bold ${inputBg}`}
            >
              {(["Canadian Holidays", "Islamic Holidays", "Store Events"] as const).map(
                (group) => (
                  <optgroup key={group} label={group}>
                    {EVENT_PRESETS.filter((p) => p.group === group).map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </optgroup>
                )
              )}
            </select>
          </div>
        ) : (
          <div className="space-y-6">
            {(["Canadian Holidays", "Islamic Holidays", "Store Events"] as const).map(
              (group) => (
                <div key={group}>
                  <h3 className="text-lg font-extrabold mb-3 text-[#1565C0] dark:text-sky-400">
                    {group}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {EVENT_PRESETS.filter((p) => p.group === group).map((preset) => {
                      const active = flyer.presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onUpdateFlyer((p) => ({
                              ...p,
                              presetId: preset.id,
                              presetTitle: preset.label,
                              subtitle: preset.defaultSubtitle,
                            }))
                          }
                          className={`rounded-xl border-2 overflow-hidden text-left transition cursor-pointer ${
                            active
                              ? "border-[#1565C0] ring-4 ring-[#1565C0]/25"
                              : "border-slate-200 dark:border-slate-700 hover:border-[#1565C0]"
                          }`}
                        >
                          <div className="relative h-24 bg-slate-900 overflow-hidden">
                            <img
                              src={preset.bannerSvg}
                              alt={preset.label}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/35 flex items-center justify-center px-3 text-center">
                              <span className="text-white font-black text-lg uppercase tracking-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)] leading-tight">
                                {preset.label}
                              </span>
                            </div>
                          </div>
                          <div className="p-2.5 flex items-center justify-between">
                            <span className="font-bold text-sm">{preset.label}</span>
                            {active && <Check className="w-5 h-5 text-[#1565C0]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
            )}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block font-bold text-sm mb-1">{copy.customTitleLabel}</label>
            <input
              type="text"
              value={flyer.customTitle}
              onChange={(e) =>
                onUpdateFlyer((p) => ({ ...p, customTitle: e.target.value }))
              }
              placeholder={copy.customTitlePlaceholder}
              className={`w-full px-4 py-3 rounded-xl border-2 text-base sm:text-lg font-bold ${inputBg}`}
            />
          </div>

          <div>
            <label className="block font-bold text-sm mb-2">{copy.wordArtLabel}</label>
            <div
              className={`grid gap-2.5 ${
                compact
                  ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {WORD_ART_STYLES.map((style) => {
                const active = flyer.wordArtStyleId === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() =>
                      onUpdateFlyer((p) => ({ ...p, wordArtStyleId: style.id }))
                    }
                    className={`rounded-xl border-2 overflow-hidden text-left cursor-pointer ${
                      active
                        ? "border-[#1565C0] ring-2 ring-[#1565C0]/30"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <div
                      className={`${
                        compact ? "h-12 px-2" : "h-24 px-3"
                      } flex items-center justify-center text-center bg-gradient-to-r ${style.bgClass}`}
                    >
                      <span
                        className={`${
                          compact ? "text-xs" : "text-xl"
                        } font-black truncate ${style.textClass}`}
                      >
                        {flyer.customTitle || "MEGA SALE"}
                      </span>
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1">
                      <span className="font-bold text-xs truncate">{style.label}</span>
                      {style.recommended && !compact && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FBC02D] text-[#111827] font-extrabold shrink-0">
                          {copy.recommended}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Header Color Theme Picker (Applies to all circular layouts) */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
        <label className="block font-bold text-sm mb-2">{copy.headerThemeLabel}</label>
        <div className="flex flex-wrap gap-2">
          {CIRCULAR_THEME_OPTIONS.map((opt) => {
            const active = activeHeaderTheme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateFlyer((p) => ({ ...p, headerThemeId: opt.id }))}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition ${
                  active
                    ? "border-[#1565C0] bg-sky-50 text-slate-900 dark:bg-blue-950/80 dark:text-white"
                    : "border-slate-300 dark:border-slate-700 hover:border-[#1565C0]"
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-white/60 shadow-xs shrink-0"
                  style={{ background: opt.swatch }}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Headline, Dates, Tagline & Footer Fine Print */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        {flyer.eventMode === "preset" && (
          <div>
            <label className="block font-bold text-sm mb-1">{copy.presetTitleLabel}</label>
            <input
              type="text"
              value={
                flyer.presetTitle ??
                (EVENT_PRESETS.find((p) => p.id === flyer.presetId)?.label || "")
              }
              onChange={(e) =>
                onUpdateFlyer((p) => ({ ...p, presetTitle: e.target.value }))
              }
              className={`w-full px-3.5 py-2.5 rounded-xl border text-base font-bold ${inputBg}`}
            />
          </div>
        )}
        <div>
          <label className="block font-bold text-sm mb-1">{copy.saleDatesLabel}</label>
          <input
            type="text"
            value={flyer.dateRange}
            onChange={(e) => onUpdateFlyer((p) => ({ ...p, dateRange: e.target.value }))}
            placeholder={copy.saleDatesPlaceholder}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
          />
        </div>
        <div>
          <label className="block font-bold text-sm mb-1">{copy.subtitleLabel}</label>
          <input
            type="text"
            value={flyer.subtitle}
            onChange={(e) => onUpdateFlyer((p) => ({ ...p, subtitle: e.target.value }))}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
          />
        </div>
        <div>
          <label className="block font-bold text-sm mb-1">{copy.promoNoteLabel}</label>
          <input
            type="text"
            value={flyer.promoNote}
            onChange={(e) => onUpdateFlyer((p) => ({ ...p, promoNote: e.target.value }))}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
          />
        </div>
      </div>
    </div>
  );
}

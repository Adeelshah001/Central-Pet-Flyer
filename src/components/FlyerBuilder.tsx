"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Home,
  Languages,
  LogOut,
  Moon,
  Percent,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
} from "lucide-react";
import FlyerPreview from "./FlyerPreview";
import {
  applyBlanketDiscount,
  calcItemPricing,
  formatCad,
  getMasterCatalog,
  roundMoney,
} from "@/lib/catalog";
import {
  CATEGORY_ICONS,
  EVENT_PRESETS,
  LAYOUT_TEMPLATES,
  recommendLayoutWithReason,
  STORE_LOGOS,
  WORD_ART_STYLES,
} from "@/lib/events-and-assets";
import { exportFlyerSheetsToPng } from "@/lib/export-png";
import { t } from "@/lib/i18n";
import type {
  CatalogProduct,
  FlyerDocument,
  FlyerItem,
  LayoutTemplateId,
  PageOrientation,
  UiLang,
} from "@/lib/types";

const MAX_ITEMS = 250;
const LOCAL_STORAGE_KEY = "central_pet_saved_flyers_v1";
const ACTIVE_DRAFT_KEY = "central_pet_active_draft_v1";

interface FlyerBuilderProps {
  username: string;
  lang: UiLang;
  dark: boolean;
  onToggleLang: () => void;
  onToggleDark: () => void;
  onSignOut: () => void;
}

function createBlankFlyer(username: string): FlyerDocument {
  const defaultPreset = EVENT_PRESETS.find((p) => p.id === "mega-sale") || EVENT_PRESETS[0];
  return {
    id: `flyer-${Date.now()}`,
    name: `${defaultPreset.label} (${new Date().toLocaleDateString("en-CA")})`,
    updatedAt: new Date().toISOString(),
    updatedBy: username,
    eventMode: "preset",
    presetId: defaultPreset.id,
    presetTitle: defaultPreset.label,
    customTitle: "",
    wordArtStyleId: WORD_ART_STYLES[0].id,
    subtitle: defaultPreset.defaultSubtitle,
    dateRange: "",
    promoNote: "Prices in CAD. While supplies last. In-store & local pickup. Central Pet Inc.",
    layoutId: "feature-cards",
    orientation: "portrait",
    logoVariant: "parrot",
    items: [],
  };
}

function ItemThumb({
  imageUrl,
  category,
  title,
  sizeClass = "w-16 h-16",
}: {
  imageUrl?: string;
  category: string;
  title: string;
  sizeClass?: string;
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title}
        className={`${sizeClass} object-contain rounded-lg bg-white p-1 border border-slate-200 shrink-0`}
      />
    );
  }
  const iconSrc = CATEGORY_ICONS[category] || CATEGORY_ICONS.Other;
  return (
    <div
      className={`${sizeClass} rounded-lg bg-sky-50 border border-slate-200 flex flex-col items-center justify-center p-1 shrink-0`}
    >
      <img src={iconSrc} alt={category} className="w-9 h-9 object-contain" />
    </div>
  );
}

export default function FlyerBuilder({
  username,
  lang,
  dark,
  onToggleLang,
  onToggleDark,
  onSignOut,
}: FlyerBuilderProps) {
  const copy = t(lang);
  const catalog = useMemo(() => getMasterCatalog(), []);
  const categories = useMemo(
    () => Array.from(new Set(catalog.map((c) => c.category))).sort(),
    [catalog]
  );

  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<"home" | "editor">("home");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [flyer, setFlyer] = useState<FlyerDocument>(() => createBlankFlyer(username));
  const [history, setHistory] = useState<FlyerDocument[]>([]);

  // Saved flyers
  const [savedFlyers, setSavedFlyers] = useState<FlyerDocument[]>([]);
  const [cloudConfigured, setCloudConfigured] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Catalog filters
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState<"all" | "shopify" | "drive">("all");
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom item form state
  const [customName, setCustomName] = useState("");
  const [customBrand, setCustomBrand] = useState("Central Pet");
  const [customCat, setCustomCat] = useState("Bird");
  const [customReg, setCustomReg] = useState("");
  const [customSale, setCustomSale] = useState("");
  const [customSpec, setCustomSpec] = useState("");
  const [customPhoto, setCustomPhoto] = useState("");

  // Blanket discount state
  const [discountMode, setDiscountMode] = useState<"percent" | "dollar">("percent");
  const [discountValue, setDiscountValue] = useState("20");
  const [pricingCols, setPricingCols] = useState(3);
  const [targetRow, setTargetRow] = useState(1);
  const [targetCol, setTargetCol] = useState(1);

  // Direct PNG export state
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [pngMessage, setPngMessage] = useState("");

  // Restore active draft on page refresh so progress is never lost
  useEffect(() => {
    try {
      const raw = localStorage.getItem(ACTIVE_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          view?: "home" | "editor";
          step?: 1 | 2 | 3 | 4;
          flyer?: FlyerDocument;
          pricingCols?: number;
        };
        if (parsed.flyer && parsed.flyer.id) {
          setFlyer(parsed.flyer);
          if (parsed.view === "home" || parsed.view === "editor") setView(parsed.view);
          if (parsed.step && [1, 2, 3, 4].includes(parsed.step)) setStep(parsed.step);
          if (parsed.pricingCols && parsed.pricingCols >= 2 && parsed.pricingCols <= 5) {
            setPricingCols(parsed.pricingCols);
          }
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save active draft on every change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        ACTIVE_DRAFT_KEY,
        JSON.stringify({ view, step, flyer, pricingCols })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, view, step, flyer, pricingCols]);

  // Clamp targetRow / targetCol when slider or item count changes
  useEffect(() => {
    const maxR = Math.max(1, Math.ceil(flyer.items.length / pricingCols));
    if (targetRow > maxR) setTargetRow(maxR);
    if (targetCol > pricingCols) setTargetCol(pricingCols);
  }, [flyer.items.length, pricingCols, targetRow, targetCol]);

  // Load saved flyers from API + local fallback
  useEffect(() => {
    async function loadFlyers() {
      try {
        const res = await fetch("/api/flyers", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            flyers: FlyerDocument[];
            cloudConfigured: boolean;
          };
          setCloudConfigured(data.cloudConfigured);
          if (data.cloudConfigured) {
            setSavedFlyers(data.flyers || []);
            return;
          }
        }
      } catch {
        // fall back to localStorage
      }
      try {
        const local = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (local) setSavedFlyers(JSON.parse(local) as FlyerDocument[]);
      } catch {
        // ignore storage errors
      }
    }
    loadFlyers();
  }, []);

  function updateFlyer(updater: (prev: FlyerDocument) => FlyerDocument) {
    setFlyer((prev) => {
      setHistory((h) => [...h.slice(-24), prev]);
      return updater(prev);
    });
  }

  function handleUndo() {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setFlyer(previous);
      return h.slice(0, -1);
    });
  }

  function startNewFlyer() {
    setHistory([]);
    setFlyer(createBlankFlyer(username));
    setStep(1);
    setView("editor");
  }

  function openSavedFlyer(doc: FlyerDocument) {
    setHistory([]);
    setFlyer(doc);
    setStep(4);
    setView("editor");
  }

  function duplicateSavedFlyer(doc: FlyerDocument) {
    const copyDoc: FlyerDocument = {
      ...doc,
      id: `flyer-${Date.now()}`,
      name: `${doc.name} (Copy)`,
      updatedAt: new Date().toISOString(),
      updatedBy: username,
    };
    setHistory([]);
    setFlyer(copyDoc);
    setStep(1);
    setView("editor");
  }

  async function deleteSavedFlyer(id: string) {
    const nextList = savedFlyers.filter((f) => f.id !== id);
    setSavedFlyers(nextList);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // ignore
    }
    if (cloudConfigured) {
      await fetch(`/api/flyers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    }
  }

  async function handleSaveFlyer() {
    setSaving(true);
    setSaveMessage("");
    const presetLabel =
      EVENT_PRESETS.find((p) => p.id === flyer.presetId)?.label || "Sale Flyer";
    const autoName =
      flyer.eventMode === "custom" && flyer.customTitle.trim()
        ? flyer.customTitle.trim()
        : `${presetLabel}${flyer.dateRange ? ` — ${flyer.dateRange}` : ""}`;

    const toSave: FlyerDocument = {
      ...flyer,
      name: autoName,
      updatedAt: new Date().toISOString(),
      updatedBy: username,
    };

    try {
      const res = await fetch("/api/flyers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toSave),
      });
      const data = (await res.json()) as {
        flyer?: FlyerDocument;
        cloudConfigured?: boolean;
      };
      const savedDoc = data.flyer || toSave;
      setFlyer(savedDoc);
      const nextList = [savedDoc, ...savedFlyers.filter((f) => f.id !== savedDoc.id)];
      setSavedFlyers(nextList);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // ignore
      }
      setCloudConfigured(Boolean(data.cloudConfigured));
      setSaveMessage(copy.savedOk);
      setTimeout(() => setSaveMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  }

  function addCatalogProduct(prod: CatalogProduct) {
    if (flyer.items.some((i) => i.id === prod.id)) {
      removeFlyerItem(prod.id);
      return;
    }
    if (flyer.items.length >= MAX_ITEMS) return;
    const newItem: FlyerItem = {
      id: prod.id,
      source: prod.source,
      title: prod.title,
      brand: prod.brand,
      category: prod.category,
      regularPrice: prod.regularPrice,
      salePrice: prod.regularPrice,
      sizeOrSpec: prod.sizeOrSpec,
      highlights: prod.highlights,
      imageUrl: prod.imageUrl,
    };
    updateFlyer((prev) => {
      const nextItems = [...prev.items, newItem];
      return {
        ...prev,
        items: nextItems,
        layoutId: recommendLayoutWithReason(nextItems).layoutId,
      };
    });
  }

  function removeFlyerItem(id: string) {
    updateFlyer((prev) => {
      const nextItems = prev.items.filter((i) => i.id !== id);
      return {
        ...prev,
        items: nextItems,
        layoutId: recommendLayoutWithReason(nextItems).layoutId,
      };
    });
  }

  function removeAllItems() {
    if (flyer.items.length === 0) return;
    updateFlyer((prev) => ({
      ...prev,
      items: [],
      layoutId: recommendLayoutWithReason([]).layoutId,
    }));
  }

  function resetItemDiscount(id: string) {
    updateFlyer((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === id ? { ...it, salePrice: it.regularPrice } : it
      ),
    }));
  }

  function resetAllDiscounts() {
    updateFlyer((prev) => ({
      ...prev,
      items: prev.items.map((it) => ({ ...it, salePrice: it.regularPrice })),
    }));
  }

  function handleCustomPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCustomPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleAddCustomItem(e: React.FormEvent) {
    e.preventDefault();
    if (!customName.trim() || flyer.items.length >= MAX_ITEMS) return;
    const reg = roundMoney(parseFloat(customReg) || 0);
    const sale = roundMoney(parseFloat(customSale) || reg);
    const newItem: FlyerItem = {
      id: `custom-${Date.now()}`,
      source: "custom",
      title: customName.trim(),
      brand: customBrand.trim() || "Central Pet",
      category: customCat,
      regularPrice: reg,
      salePrice: sale,
      sizeOrSpec: customSpec.trim(),
      imageUrl: customPhoto || undefined,
    };
    updateFlyer((prev) => {
      const nextItems = [...prev.items, newItem];
      return {
        ...prev,
        items: nextItems,
        layoutId: recommendLayoutWithReason(nextItems).layoutId,
      };
    });
    setCustomName("");
    setCustomReg("");
    setCustomSale("");
    setCustomSpec("");
    setCustomPhoto("");
    setShowCustomForm(false);
  }

  function handleBlanketApply(
    scope: { type: "all" } | { type: "row"; index: number } | { type: "col"; index: number }
  ) {
    const amount = parseFloat(discountValue);
    if (Number.isNaN(amount) || amount <= 0) return;
    updateFlyer((prev) => ({
      ...prev,
      items: applyBlanketDiscount(prev.items, pricingCols, scope, discountMode, amount),
    }));
  }

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (catFilter !== "ALL" && item.category !== catFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [catalog, search, catFilter, sourceFilter]);

  const selectedIdSet = useMemo(() => new Set(flyer.items.map((i) => i.id)), [flyer.items]);
  const totalRows = Math.max(1, Math.ceil(flyer.items.length / pricingCols));
  const layoutRec = useMemo(() => recommendLayoutWithReason(flyer.items), [flyer.items]);
  const recommendedLayoutId = layoutRec.layoutId;

  async function handleExportPng() {
    if (!previewRef.current || exportingPng) return;
    setExportingPng(true);
    setPngMessage(copy.exportingPng);
    try {
      const titleSlug =
        flyer.eventMode === "custom"
          ? flyer.customTitle || "central-pet-flyer"
          : flyer.presetTitle || flyer.presetId || "central-pet-flyer";
      const count = await exportFlyerSheetsToPng(previewRef.current, titleSlug, (cur, tot) => {
        setPngMessage(tot > 1 ? `PNG ${cur}/${tot}...` : copy.exportingPng);
      });
      setPngMessage(count > 1 ? `${copy.exportedPngOk} (${count})` : copy.exportedPngOk);
      setTimeout(() => setPngMessage(""), 3500);
    } catch {
      setPngMessage(copy.exportPngError);
      setTimeout(() => setPngMessage(""), 4000);
    } finally {
      setExportingPng(false);
    }
  }

  const cardBg = dark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";
  const inputBg = dark
    ? "bg-slate-800 border-slate-700 text-white"
    : "bg-slate-50 border-slate-300 text-slate-900";

  return (
    <div
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`min-h-screen ${
        dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* Top Bar (Hidden when printing) */}
      <header
        className={`no-print sticky top-0 z-30 border-b px-4 py-3 shadow-sm ${
          dark ? "bg-slate-900/95 border-slate-800" : "bg-white/95 border-slate-200"
        } backdrop-blur`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logos/official-parrot-logo.png"
              alt="Central Pet"
              className="h-10 w-auto bg-white rounded-md p-0.5 border border-slate-200"
            />
            <div>
              <div className="font-extrabold text-lg leading-tight text-[#1565C0] dark:text-sky-400">
                {copy.appTitle}
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === "ur"
                  ? `Made by Adeel • ${copy.flyerAlwaysEnglish} • ${username}`
                  : `Made by Adeel • ${username}`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {view === "editor" && (
              <>
                <button
                  type="button"
                  onClick={() => setView("home")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm border cursor-pointer ${
                    dark
                      ? "bg-slate-800 border-slate-700 hover:bg-slate-700"
                      : "bg-slate-100 border-slate-300 hover:bg-slate-200"
                  }`}
                >
                  <Home className="w-4 h-4" />
                  {copy.backHome}
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm border cursor-pointer disabled:opacity-40 ${
                    dark
                      ? "bg-slate-800 border-slate-700 hover:bg-slate-700"
                      : "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
                  }`}
                >
                  <Undo2 className="w-4 h-4" />
                  {copy.undo}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm border cursor-pointer ${
                dark
                  ? "bg-slate-800 border-slate-700 hover:bg-slate-700"
                  : "bg-white border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Languages className="w-4 h-4 text-[#1565C0]" />
              {lang === "en" ? "اردو" : "English"}
            </button>

            <button
              type="button"
              onClick={onToggleDark}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm border cursor-pointer ${
                dark
                  ? "bg-slate-800 border-slate-700 hover:bg-slate-700"
                  : "bg-white border-slate-300 hover:bg-slate-50"
              }`}
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              {dark ? copy.lightMode : copy.darkMode}
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm bg-red-600/10 text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-600/20 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {copy.signOut}
            </button>
          </div>
        </div>
      </header>

      {/* HOME HUB */}
      {view === "home" && (
        <main className="max-w-5xl mx-auto p-4 sm:p-8 space-y-8">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-black">{copy.homeTitle}</h1>
          </div>

          <button
            type="button"
            onClick={startNewFlyer}
            className="w-full text-left p-6 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] text-white shadow-lg transition flex items-center gap-5 cursor-pointer"
          >
            <FilePlus2 className="w-12 h-12 text-[#FBC02D] shrink-0" />
            <div>
              <div className="text-2xl font-black">{copy.createNew}</div>
              <p className="text-sky-100 text-base mt-0.5">{copy.createNewDesc}</p>
            </div>
          </button>

          <section className={`rounded-2xl border p-5 sm:p-6 ${cardBg}`}>
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div className="flex items-start gap-3">
                <FolderOpen className="w-7 h-7 text-[#2E7D32] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xl font-extrabold leading-tight">{copy.previousFlyers}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {copy.previousFlyersDesc}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {cloudConfigured ? copy.cloudSyncNote : copy.localFallbackNote}
              </span>
            </div>
            {savedFlyers.length === 0 ? (
              <p className="text-slate-500 py-8 text-center text-base">{copy.noSavedFlyers}</p>
            ) : (
              <div className="space-y-3">
                {savedFlyers.map((doc) => (
                  <div
                    key={doc.id}
                    className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border ${
                      dark ? "border-slate-800 bg-slate-800/40" : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-lg">{doc.name}</div>
                      <div className="text-sm text-slate-500">
                        {doc.items.length} {copy.itemsUnit} • {doc.orientation} •{" "}
                        {new Date(doc.updatedAt).toLocaleDateString("en-CA")} ({doc.updatedBy})
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openSavedFlyer(doc)}
                        className="px-4 py-2.5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold text-sm cursor-pointer"
                      >
                        {copy.openFlyer}
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateSavedFlyer(doc)}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                        {copy.duplicateFlyer}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedFlyer(doc.id)}
                        className="px-3 py-2.5 rounded-xl bg-red-600/10 text-red-600 font-bold text-sm cursor-pointer"
                        aria-label={copy.deleteFlyer}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* 4-STEP EDITOR */}
      {view === "editor" && (
        <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
          {/* Stepper Bar (Hidden when printing) */}
          <nav className="no-print grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                [1, copy.step1],
                [2, `${copy.step2} (${flyer.items.length}/${MAX_ITEMS})`],
                [3, copy.step3],
                [4, copy.step4],
              ] as const
            ).map(([num, label]) => (
              <button
                key={num}
                type="button"
                onClick={() => setStep(num)}
                className={`py-3.5 px-4 rounded-xl font-extrabold text-base border-2 transition cursor-pointer ${
                  step === num
                    ? "bg-[#1565C0] border-[#1565C0] text-white shadow-md"
                    : dark
                      ? "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                      : "bg-white border-slate-200 text-slate-700 hover:border-[#1565C0]"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* STEP 1: EVENT & HEADER */}
          {step === 1 && (
            <section className={`no-print rounded-2xl border p-5 sm:p-6 space-y-6 ${cardBg}`}>
              <h2 className="text-2xl font-black">{copy.eventHeading}</h2>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => updateFlyer((p) => ({ ...p, eventMode: "preset" }))}
                  className={`px-5 py-3 rounded-xl font-extrabold text-base border-2 cursor-pointer ${
                    flyer.eventMode === "preset"
                      ? "bg-[#1565C0] border-[#1565C0] text-white"
                      : "border-slate-300 dark:border-slate-700"
                  }`}
                >
                  {copy.presetTab}
                </button>
                <button
                  type="button"
                  onClick={() => updateFlyer((p) => ({ ...p, eventMode: "custom" }))}
                  className={`px-5 py-3 rounded-xl font-extrabold text-base border-2 cursor-pointer flex items-center gap-2 ${
                    flyer.eventMode === "custom"
                      ? "bg-[#C62828] border-[#C62828] text-white"
                      : "border-slate-300 dark:border-slate-700"
                  }`}
                >
                  <Sparkles className="w-5 h-5" />
                  {copy.customTab}
                </button>
              </div>

              {flyer.eventMode === "preset" ? (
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
                                  updateFlyer((p) => ({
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
              ) : (
                <div className="space-y-5">
                  <div>
                    <label className="block font-bold text-base mb-1.5">
                      {copy.customTitleLabel}
                    </label>
                    <input
                      type="text"
                      value={flyer.customTitle}
                      onChange={(e) =>
                        updateFlyer((p) => ({ ...p, customTitle: e.target.value }))
                      }
                      placeholder={copy.customTitlePlaceholder}
                      className={`w-full px-4 py-3.5 rounded-xl border-2 text-lg font-bold ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-base mb-2">{copy.wordArtLabel}</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {WORD_ART_STYLES.map((style) => {
                        const active = flyer.wordArtStyleId === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() =>
                              updateFlyer((p) => ({ ...p, wordArtStyleId: style.id }))
                            }
                            className={`rounded-xl border-2 overflow-hidden text-left cursor-pointer ${
                              active
                                ? "border-[#1565C0] ring-4 ring-[#1565C0]/25"
                                : "border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <div
                              className={`h-24 px-3 flex items-center justify-center text-center bg-gradient-to-r ${style.bgClass}`}
                            >
                              <span className={`text-xl font-black ${style.textClass}`}>
                                {flyer.customTitle || "MEGA SALE"}
                              </span>
                            </div>
                            <div className="p-2.5 flex items-center justify-between">
                              <span className="font-bold text-sm">{style.label}</span>
                              {style.recommended && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FBC02D] text-[#111827] font-extrabold">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                {flyer.eventMode === "preset" && (
                  <div>
                    <label className="block font-bold text-sm mb-1">{copy.presetTitleLabel}</label>
                    <input
                      type="text"
                      value={flyer.presetTitle ?? (EVENT_PRESETS.find((p) => p.id === flyer.presetId)?.label || "")}
                      onChange={(e) => updateFlyer((p) => ({ ...p, presetTitle: e.target.value }))}
                      className={`w-full px-4 py-3 rounded-xl border text-base font-bold ${inputBg}`}
                    />
                  </div>
                )}
                <div>
                  <label className="block font-bold text-sm mb-1">{copy.saleDatesLabel}</label>
                  <input
                    type="text"
                    value={flyer.dateRange}
                    onChange={(e) => updateFlyer((p) => ({ ...p, dateRange: e.target.value }))}
                    placeholder={copy.saleDatesPlaceholder}
                    className={`w-full px-4 py-3 rounded-xl border text-base ${inputBg}`}
                  />
                </div>
                <div>
                  <label className="block font-bold text-sm mb-1">{copy.subtitleLabel}</label>
                  <input
                    type="text"
                    value={flyer.subtitle}
                    onChange={(e) => updateFlyer((p) => ({ ...p, subtitle: e.target.value }))}
                    className={`w-full px-4 py-3 rounded-xl border text-base ${inputBg}`}
                  />
                </div>
              </div>
            </section>
          )}

          {/* STEP 2: MASTER CATALOG + CUSTOM ITEM */}
          {step === 2 && (
            <section className={`no-print rounded-2xl border p-5 sm:p-6 space-y-5 ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black">
                  {copy.catalogHeading} —{" "}
                  <span className="text-[#1565C0] dark:text-sky-400">
                    {flyer.items.length} / {MAX_ITEMS}
                  </span>
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={removeAllItems}
                    disabled={flyer.items.length === 0}
                    className="px-4 py-3 rounded-xl border-2 border-red-600/40 bg-red-600/10 hover:bg-red-600/20 text-red-700 dark:text-red-300 font-extrabold text-base flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-5 h-5" />
                    {copy.removeAll}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCustomForm((s) => !s)}
                    className="px-4 py-3 rounded-xl bg-[#2E7D32] hover:bg-green-800 text-white font-extrabold text-base flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                    {copy.addCustomItemBtn}
                  </button>
                </div>
              </div>

              {showCustomForm && (
                <form
                  onSubmit={handleAddCustomItem}
                  className={`p-4 rounded-xl border-2 border-[#2E7D32] grid grid-cols-1 sm:grid-cols-3 gap-3 ${
                    dark ? "bg-slate-800/60" : "bg-green-50/70"
                  }`}
                >
                  <input
                    required
                    placeholder={copy.customItemName}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <input
                    placeholder={copy.customItemBrand}
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <select
                    value={customCat}
                    onChange={(e) => setCustomCat(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={copy.customItemReg}
                    value={customReg}
                    onChange={(e) => setCustomReg(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={copy.customItemSale}
                    value={customSale}
                    onChange={(e) => setCustomSale(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <input
                    placeholder={copy.customItemSpec}
                    value={customSpec}
                    onChange={(e) => setCustomSpec(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <div className="sm:col-span-2 flex items-center gap-3">
                    <label className="text-sm font-bold">{copy.customItemPhoto}:</label>
                    <input type="file" accept="image/*" onChange={handleCustomPhotoUpload} />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-[#2E7D32] text-white font-extrabold text-base cursor-pointer"
                  >
                    {copy.addCustomSubmit}
                  </button>
                </form>
              )}

              {/* Search & Filter Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className={`w-full pl-11 pr-4 py-3 rounded-xl border text-base ${inputBg}`}
                  />
                </div>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className={`px-4 py-3 rounded-xl border text-base font-semibold ${inputBg}`}
                >
                  <option value="ALL">{copy.allCategories}</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={sourceFilter}
                  onChange={(e) =>
                    setSourceFilter(e.target.value as "all" | "shopify" | "drive")
                  }
                  className={`px-4 py-3 rounded-xl border text-base font-semibold ${inputBg}`}
                >
                  <option value="all">{copy.allSources} ({catalog.length})</option>
                  <option value="shopify">{copy.shopifySource}</option>
                  <option value="drive">{copy.driveSource}</option>
                </select>
              </div>

              {flyer.items.length >= MAX_ITEMS && (
                <div className="p-3 rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-200 font-bold">
                  {copy.limitReached}
                </div>
              )}

              {/* Catalog Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredCatalog.slice(0, 250).map((prod) => {
                  const isAdded = selectedIdSet.has(prod.id);
                  return (
                    <div
                      key={prod.id}
                      className={`p-3.5 rounded-xl border-2 flex items-center gap-3 transition ${
                        isAdded
                          ? "border-[#1565C0] bg-sky-50/70 dark:bg-sky-950/30"
                          : dark
                            ? "border-slate-800 bg-slate-800/40"
                            : "border-slate-200 bg-white"
                      }`}
                    >
                      <ItemThumb
                        imageUrl={prod.imageUrl}
                        category={prod.category}
                        title={prod.title}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-500 truncate">
                          {prod.brand} • {prod.category}
                        </div>
                        <div className="font-extrabold text-sm leading-snug line-clamp-2">
                          {prod.title}
                        </div>
                        <div className="font-black text-base text-[#1565C0] dark:text-sky-400 mt-0.5">
                          {formatCad(prod.regularPrice)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addCatalogProduct(prod)}
                        disabled={!isAdded && flyer.items.length >= MAX_ITEMS}
                        className={`px-3.5 py-2.5 rounded-xl font-extrabold text-sm shrink-0 cursor-pointer disabled:opacity-40 ${
                          isAdded
                            ? "bg-[#C62828] text-white"
                            : "bg-[#1565C0] hover:bg-[#0D47A1] text-white"
                        }`}
                      >
                        {isAdded ? copy.removeItem : copy.addItem}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* STEP 3: PRICING & BLANKET DISCOUNTS */}
          {step === 3 && (
            <section className={`no-print rounded-2xl border p-5 sm:p-6 space-y-6 ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black">{copy.pricingHeading}</h2>
                {flyer.items.length > 0 && (
                  <button
                    type="button"
                    onClick={resetAllDiscounts}
                    className="px-4 py-2.5 rounded-xl border-2 border-amber-500 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {copy.resetAllDiscounts}
                  </button>
                )}
              </div>

              {/* Blanket Discount Bar */}
              <div
                className={`p-4 rounded-xl border-2 border-[#1565C0]/40 space-y-4 ${
                  dark ? "bg-slate-800/60" : "bg-sky-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 font-extrabold text-lg text-[#0D47A1] dark:text-sky-300">
                    <Percent className="w-5 h-5" />
                    {copy.blanketTitle}
                  </div>

                  {/* Senior-friendly Column Slider */}
                  <div className="flex items-center gap-3 min-w-[220px]">
                    <label
                      htmlFor="col-slider"
                      className="text-sm font-extrabold whitespace-nowrap"
                    >
                      {copy.columnsSliderLabel}:{" "}
                      <span className="text-[#1565C0] dark:text-sky-400 text-base">
                        {pricingCols}
                      </span>
                    </label>
                    <div className="flex-1 flex flex-col">
                      <input
                        id="col-slider"
                        type="range"
                        min={2}
                        max={5}
                        step={1}
                        value={pricingCols}
                        onChange={(e) => setPricingCols(Number(e.target.value))}
                        className="w-full accent-[#1565C0] cursor-pointer h-2.5"
                      />
                      <div className="flex justify-between text-[11px] font-bold text-slate-500 px-0.5">
                        <span>2</span>
                        <span>3</span>
                        <span>4</span>
                        <span>5</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setDiscountMode("percent")}
                      className={`px-4 py-2.5 font-extrabold text-sm cursor-pointer ${
                        discountMode === "percent"
                          ? "bg-[#1565C0] text-white"
                          : "bg-white dark:bg-slate-900"
                      }`}
                    >
                      {copy.discountPercent}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountMode("dollar")}
                      className={`px-4 py-2.5 font-extrabold text-sm cursor-pointer ${
                        discountMode === "dollar"
                          ? "bg-[#1565C0] text-white"
                          : "bg-white dark:bg-slate-900"
                      }`}
                    >
                      {copy.discountDollar}
                    </button>
                  </div>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    aria-label={copy.discountAmount}
                    className={`w-28 px-3.5 py-2.5 rounded-xl border-2 text-lg font-black ${inputBg}`}
                  />

                  <button
                    type="button"
                    onClick={() => handleBlanketApply({ type: "all" })}
                    className="px-4 py-2.5 rounded-xl bg-[#C62828] hover:bg-[#B71C1C] text-white font-extrabold text-sm cursor-pointer"
                  >
                    {copy.applyWholeGrid}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={targetRow}
                      onChange={(e) => setTargetRow(Number(e.target.value))}
                      className={`px-3 py-2.5 rounded-xl border text-sm font-bold ${inputBg}`}
                    >
                      {Array.from({ length: totalRows }, (_, i) => (
                        <option key={i} value={i + 1}>
                          {copy.rowLabel} {i + 1}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleBlanketApply({ type: "row", index: targetRow - 1 })}
                      className="px-3.5 py-2.5 rounded-xl bg-[#1565C0] text-white font-bold text-sm cursor-pointer"
                    >
                      {copy.applyRow}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={targetCol}
                      onChange={(e) => setTargetCol(Number(e.target.value))}
                      className={`px-3 py-2.5 rounded-xl border text-sm font-bold ${inputBg}`}
                    >
                      {Array.from({ length: pricingCols }, (_, i) => (
                        <option key={i} value={i + 1}>
                          {copy.colLabel} {i + 1}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleBlanketApply({ type: "col", index: targetCol - 1 })}
                      className="px-3.5 py-2.5 rounded-xl bg-[#2E7D32] text-white font-bold text-sm cursor-pointer"
                    >
                      {copy.applyCol}
                    </button>
                  </div>
                </div>
              </div>

              {/* Editable Item Grid with Image Previews + Reset Discount */}
              {flyer.items.length === 0 ? (
                <p className="text-center text-slate-500 py-8">
                  Go back to Step 2 to select products first.
                </p>
              ) : (
                <div
                  className="grid gap-3"
                  style={{
                    gridTemplateColumns: `repeat(${pricingCols}, minmax(0, 1fr))`,
                  }}
                >
                  {flyer.items.map((item, idx) => {
                    const rowNum = Math.floor(idx / pricingCols) + 1;
                    const colNum = (idx % pricingCols) + 1;
                    const pricing = calcItemPricing(item.regularPrice, item.salePrice);
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border flex flex-col gap-2 ${
                          dark ? "border-slate-700 bg-slate-800/50" : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
                          <span>
                            R{rowNum} • C{colNum}
                          </span>
                          {pricing.hasDiscount && (
                            <button
                              type="button"
                              onClick={() => resetItemDiscount(item.id)}
                              className="text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              {copy.resetDiscount}
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <ItemThumb
                            imageUrl={item.imageUrl}
                            category={item.category}
                            title={item.title}
                            sizeClass="w-14 h-14"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-slate-500 truncate">
                              {item.brand}
                            </div>
                            <div className="font-extrabold text-sm leading-snug line-clamp-2">
                              {item.title}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500">
                              {copy.regularPrice}
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.regularPrice}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                updateFlyer((prev) => ({
                                  ...prev,
                                  items: prev.items.map((it) =>
                                    it.id === item.id ? { ...it, regularPrice: val } : it
                                  ),
                                }));
                              }}
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-sm font-bold ${inputBg}`}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#C62828]">
                              {copy.salePrice}
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.salePrice}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                updateFlyer((prev) => ({
                                  ...prev,
                                  items: prev.items.map((it) =>
                                    it.id === item.id ? { ...it, salePrice: val } : it
                                  ),
                                }));
                              }}
                              className={`w-full px-2.5 py-1.5 rounded-lg border-2 border-[#C62828] text-sm font-black ${inputBg}`}
                            />
                          </div>
                        </div>

                        {pricing.hasDiscount && (
                          <div className="text-xs font-extrabold text-[#2E7D32] dark:text-emerald-400">
                            {copy.youSave}: {formatCad(pricing.savings)} ({pricing.percentOff}% OFF)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* STEP 4: SMART LAYOUT, PREVIEW & PRINT PDF */}
          {step === 4 && (
            <section className="space-y-5">
              <div className={`no-print rounded-2xl border p-5 space-y-5 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-black">{copy.previewHeading}</h2>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleSaveFlyer}
                      disabled={saving}
                      className="px-5 py-3 rounded-xl bg-[#2E7D32] hover:bg-green-800 text-white font-extrabold text-base flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-5 h-5" />
                      {saving ? copy.saving : saveMessage || copy.saveCloud}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportPng}
                      disabled={exportingPng || flyer.items.length === 0}
                      className="px-5 py-3 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white font-extrabold text-base flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
                    >
                      <Download className="w-5 h-5" />
                      {pngMessage || copy.downloadPng}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-5 py-3 rounded-xl bg-[#C62828] hover:bg-[#B71C1C] text-white font-extrabold text-base flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <Printer className="w-5 h-5" />
                      {copy.printPdf}
                    </button>
                  </div>
                </div>

                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {copy.printTip}
                </p>

                {/* Layout Selector + Smart Recommendation Reason */}
                <div>
                  <div className="font-bold text-sm mb-2">{copy.layoutLabel}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    {LAYOUT_TEMPLATES.map((tpl) => {
                      const active = flyer.layoutId === tpl.id;
                      const isRec = recommendedLayoutId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() =>
                            updateFlyer((p) => ({
                              ...p,
                              layoutId: tpl.id as LayoutTemplateId,
                            }))
                          }
                          className={`p-3 rounded-xl border-2 text-left cursor-pointer ${
                            active
                              ? "border-[#1565C0] bg-sky-50 text-slate-900 dark:bg-blue-950/80 dark:text-white"
                              : "border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-extrabold text-sm">{tpl.label}</span>
                            {isRec && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FBC02D] text-[#111827] font-black shrink-0">
                                {copy.recommended}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            <span dir="ltr">{tpl.rangeLabel}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-xs font-semibold text-[#0D47A1] dark:text-sky-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === "ur" ? layoutRec.reasonUr : layoutRec.reasonEn}</span>
                  </div>
                </div>

                {/* Orientation + Logo */}
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <div className="font-bold text-sm mb-1.5">{copy.orientationLabel}</div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["portrait", copy.portrait],
                          ["landscape", copy.landscape],
                          ["square", copy.square],
                        ] as [PageOrientation, string][]
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => updateFlyer((p) => ({ ...p, orientation: val }))}
                          className={`px-3.5 py-2 rounded-xl border-2 font-bold text-sm cursor-pointer ${
                            flyer.orientation === val
                              ? "bg-[#1565C0] border-[#1565C0] text-white"
                              : "border-slate-300 dark:border-slate-700"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-bold text-sm mb-1.5">{copy.logoLabel}</div>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(STORE_LOGOS) as (keyof typeof STORE_LOGOS)[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateFlyer((p) => ({ ...p, logoVariant: key }))}
                          className={`px-3.5 py-2 rounded-xl border-2 font-bold text-sm cursor-pointer ${
                            flyer.logoVariant === key
                              ? "bg-[#1565C0] border-[#1565C0] text-white"
                              : "border-slate-300 dark:border-slate-700"
                          }`}
                        >
                          {STORE_LOGOS[key].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live English-Only Print-Ready Flyer */}
              <div ref={previewRef}>
                <FlyerPreview flyer={flyer} />
              </div>
            </section>
          )}

          {/* Bottom Step Navigation (Hidden when printing) */}
          <div className="no-print flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
              className="px-5 py-3.5 rounded-xl border-2 border-slate-300 dark:border-slate-700 font-extrabold text-base flex items-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              {copy.prevStep}
            </button>
            {step < 4 && (
              <button
                type="button"
                onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
                className="px-6 py-3.5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white font-extrabold text-base flex items-center gap-2 shadow-md cursor-pointer"
              >
                {copy.nextStep}
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

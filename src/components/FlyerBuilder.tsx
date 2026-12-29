"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Home,
  Languages,
  LogOut,
  Moon,
  Pencil,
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
  Upload,
  X,
} from "lucide-react";
import EventHeaderEditor from "./EventHeaderEditor";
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
const CUSTOM_ITEMS_KEY = "central_pet_custom_items_v1";
const AUTOSAVE_KEY = "central_pet_autosave_v1";

function formatFlyerTimestamp(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const datePart = d.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-CA", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

function flyerContentSignature(doc: FlyerDocument): string {
  const { updatedAt: _u, createdAt: _c, ...rest } = doc;
  return JSON.stringify(rest);
}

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
  const nowIso = new Date().toISOString();
  return {
    id: `flyer-${Date.now()}`,
    name: `${defaultPreset.label} (${formatFlyerTimestamp(nowIso)})`,
    createdAt: nowIso,
    updatedAt: nowIso,
    updatedBy: username,
    eventMode: "preset",
    presetId: defaultPreset.id,
    presetTitle: defaultPreset.label,
    customTitle: "",
    wordArtStyleId: WORD_ART_STYLES[0].id,
    headerThemeId: "auto",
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

function DecimalInput({
  value,
  emptyFallback,
  onCommit,
  className,
}: {
  value: number;
  emptyFallback: number;
  onCommit: (next: number) => void;
  className: string;
}) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(String(value));
    }
  }, [value, focused]);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={text}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const raw = e.target.value;
        if (!/^\d*\.?\d*$/.test(raw)) return;
        setText(raw);
        if (raw !== "" && raw !== ".") {
          const parsed = parseFloat(raw);
          if (!Number.isNaN(parsed)) {
            onCommit(roundMoney(parsed));
          }
        }
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = parseFloat(text);
        if (text.trim() === "" || Number.isNaN(parsed)) {
          const fallback = roundMoney(emptyFallback);
          setText(String(fallback));
          if (fallback !== value) onCommit(fallback);
        } else {
          const rounded = roundMoney(parsed);
          setText(String(rounded));
          if (rounded !== value) onCommit(rounded);
        }
      }}
      className={className}
    />
  );
}

function OrientationShapeIcon({
  orientation,
  active,
}: {
  orientation: PageOrientation;
  active: boolean;
}) {
  const frameClass =
    orientation === "portrait"
      ? "w-5 h-7"
      : orientation === "landscape"
        ? "w-7 h-5"
        : "w-6 h-6";
  const borderClass = active
    ? "border-white bg-white/15"
    : "border-slate-500 dark:border-slate-400 bg-slate-100 dark:bg-slate-800";
  const barClass = active ? "bg-white/90" : "bg-[#1565C0] dark:bg-sky-400";
  const cellClass = active ? "bg-white/60" : "bg-slate-400/70 dark:bg-slate-500";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex flex-col justify-between p-[2px] rounded-[3px] border-2 shrink-0 ${frameClass} ${borderClass}`}
    >
      <span className={`w-full h-[3px] rounded-[1px] ${barClass}`} />
      <span className="grid grid-cols-2 gap-[1.5px] flex-1 mt-[2px]">
        <span className={`rounded-[1px] ${cellClass}`} />
        <span className={`rounded-[1px] ${cellClass}`} />
        <span className={`rounded-[1px] ${cellClass}`} />
        <span className={`rounded-[1px] ${cellClass}`} />
      </span>
    </span>
  );
}

function hydrateFlyerItemImages(
  items: FlyerItem[],
  catalogList: CatalogProduct[]
): FlyerItem[] {
  if (!items.length || !catalogList.length) return items;
  const byId = new Map<string, CatalogProduct>();
  const byTitle = new Map<string, CatalogProduct>();
  for (const prod of catalogList) {
    byId.set(prod.id, prod);
    const normTitle = prod.title.trim().toLowerCase();
    if (!byTitle.has(normTitle)) byTitle.set(normTitle, prod);
  }
  let changed = false;
  const next = items.map((item) => {
    const match = byId.get(item.id) || byTitle.get(item.title.trim().toLowerCase());
    if (!match?.imageUrl) return item;
    const missingImg = !item.imageUrl || !item.imageUrl.trim();
    const shouldUpgradeToLocal =
      item.source !== "custom" &&
      match.imageUrl.startsWith("/assets/") &&
      item.imageUrl !== match.imageUrl;
    if (missingImg || shouldUpgradeToLocal) {
      changed = true;
      return { ...item, imageUrl: match.imageUrl };
    }
    return item;
  });
  return changed ? next : items;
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
  const baseCatalog = useMemo(() => getMasterCatalog(), []);
  const [customCatalog, setCustomCatalog] = useState<CatalogProduct[]>([]);
  const catalog = useMemo(
    () => [...customCatalog, ...baseCatalog],
    [customCatalog, baseCatalog]
  );
  const categories = useMemo(
    () => Array.from(new Set(catalog.map((c) => c.category))).sort(),
    [catalog]
  );

  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<"home" | "editor">("home");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [step2Tab, setStep2Tab] = useState<"browse" | "pricing">("browse");
  const [showAdvancedPricing, setShowAdvancedPricing] = useState(false);
  const [showPreviewHeaderEditor, setShowPreviewHeaderEditor] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [flyer, setFlyer] = useState<FlyerDocument>(() => createBlankFlyer(username));
  const [history, setHistory] = useState<FlyerDocument[]>([]);

  // Saved flyers & Auto-save (default ON)
  const [savedFlyers, setSavedFlyers] = useState<FlyerDocument[]>([]);
  const [cloudConfigured, setCloudConfigured] = useState<boolean>(true);
  const [autoSave, setAutoSave] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [lastSavedTime, setLastSavedTime] = useState("");
  const lastSavedSigRef = useRef<string>("");

  // Catalog filters
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState<"all" | "shopify" | "drive" | "custom">("all");
  const [showAddedOnly, setShowAddedOnly] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);

  // Custom item form state
  const [customName, setCustomName] = useState("");
  const [customBrand, setCustomBrand] = useState("Central Pet");
  const [customCat, setCustomCat] = useState("Bird");
  const [customReg, setCustomReg] = useState("");
  const [customSale, setCustomSale] = useState("");
  const [customSpec, setCustomSpec] = useState("");
  const [customPhoto, setCustomPhoto] = useState("");
  const [customPhotoName, setCustomPhotoName] = useState("");

  // Blanket discount & pricing page state
  const [discountMode, setDiscountMode] = useState<"percent" | "dollar">("percent");
  const [discountValue, setDiscountValue] = useState("20");
  const [pricingCols, setPricingCols] = useState(3);
  const [targetRow, setTargetRow] = useState(1);
  const [targetCol, setTargetCol] = useState(1);
  const [pricingSearch, setPricingSearch] = useState("");
  const [inspectedItemId, setInspectedItemId] = useState<string | null>(null);
  const inspectedItem = useMemo(
    () => flyer.items.find((it) => it.id === inspectedItemId) ?? null,
    [flyer.items, inspectedItemId]
  );

  // Direct PNG export state
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [pngMessage, setPngMessage] = useState("");

  // Restore active draft & saved custom items on page refresh so progress is never lost
  useEffect(() => {
    try {
      const savedCustomRaw = localStorage.getItem(CUSTOM_ITEMS_KEY);
      const loadedCustom: CatalogProduct[] = savedCustomRaw ? JSON.parse(savedCustomRaw) : [];
      const customMap = new Map<string, CatalogProduct>(
        Array.isArray(loadedCustom) ? loadedCustom.map((item) => [item.id, item]) : []
      );

      const savedAuto = localStorage.getItem(AUTOSAVE_KEY);
      if (savedAuto === "false") setAutoSave(false);

      const raw = localStorage.getItem(ACTIVE_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          view?: "home" | "editor";
          step?: 1 | 2 | 3 | 4;
          flyer?: FlyerDocument;
          pricingCols?: number;
        };
        if (parsed.flyer && parsed.flyer.id) {
          const hydratedDraft: FlyerDocument = {
            ...parsed.flyer,
            items: hydrateFlyerItemImages(parsed.flyer.items || [], baseCatalog),
          };
          setFlyer(hydratedDraft);
          lastSavedSigRef.current = flyerContentSignature(hydratedDraft);
          for (const it of parsed.flyer.items || []) {
            if (it.source === "custom" && !customMap.has(it.id)) {
              customMap.set(it.id, {
                id: it.id,
                source: "custom",
                title: it.title,
                brand: it.brand,
                category: it.category,
                regularPrice: it.regularPrice,
                salePrice: it.salePrice,
                sizeOrSpec: it.sizeOrSpec,
                imageUrl: it.imageUrl,
              });
            }
          }
          if (parsed.view === "home" || parsed.view === "editor") setView(parsed.view);
          if (parsed.step === 4) {
            setStep(3);
          } else if (parsed.step && [1, 2, 3].includes(parsed.step)) {
            setStep(parsed.step as 1 | 2 | 3);
          }
          if (parsed.pricingCols && parsed.pricingCols >= 2 && parsed.pricingCols <= 5) {
            setPricingCols(parsed.pricingCols);
          }
        }
      }
      setCustomCatalog(Array.from(customMap.values()));
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, [baseCatalog]);

  // Keep active flyer item photos in sync with catalog (heals saved flyers with missing/stale imageUrl)
  useEffect(() => {
    setFlyer((prev) => {
      const nextItems = hydrateFlyerItemImages(prev.items, catalog);
      return nextItems === prev.items ? prev : { ...prev, items: nextItems };
    });
  }, [catalog]);

  // Persist auto-save preference
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(AUTOSAVE_KEY, String(autoSave));
    } catch {
      // ignore
    }
  }, [hydrated, autoSave]);

  // Show floating scroll-to-top button once user scrolls down
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-save custom catalog items
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(customCatalog));
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, customCatalog]);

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
    const blank = createBlankFlyer(username);
    setHistory([]);
    setFlyer(blank);
    lastSavedSigRef.current = flyerContentSignature(blank);
    setLastSavedTime("");
    setStep(1);
    setStep2Tab("browse");
    setView("editor");
  }

  function openSavedFlyer(doc: FlyerDocument) {
    const hydratedDoc: FlyerDocument = {
      ...doc,
      items: hydrateFlyerItemImages(doc.items || [], catalog),
    };
    setHistory([]);
    setFlyer(hydratedDoc);
    lastSavedSigRef.current = flyerContentSignature(hydratedDoc);
    setLastSavedTime("");
    setStep(3);
    setView("editor");
  }

  function duplicateSavedFlyer(doc: FlyerDocument) {
    const nowIso = new Date().toISOString();
    const copyDoc: FlyerDocument = {
      ...doc,
      items: hydrateFlyerItemImages(doc.items || [], catalog),
      id: `flyer-${Date.now()}`,
      name: `${doc.name} (Copy)`,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: username,
    };
    setHistory([]);
    setFlyer(copyDoc);
    lastSavedSigRef.current = "";
    setLastSavedTime("");
    setStep(1);
    setView("editor");
  }

  async function deleteSavedFlyer(id: string) {
    const target = savedFlyers.find((f) => f.id === id);
    const label = target?.name || "this flyer";
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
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

  const saveFlyerDoc = useCallback(
    async (docToSave: FlyerDocument, silent = false) => {
      setSaving(true);
      if (!silent) setSaveMessage("");
      const nowIso = new Date().toISOString();
      const createdIso = docToSave.createdAt || docToSave.updatedAt || nowIso;
      const presetLabel =
        EVENT_PRESETS.find((p) => p.id === docToSave.presetId)?.label || "Sale Flyer";
      const baseName =
        docToSave.eventMode === "custom" && docToSave.customTitle.trim()
          ? docToSave.customTitle.trim()
          : docToSave.presetTitle?.trim() || presetLabel;
      const autoName = docToSave.dateRange
        ? `${baseName} — ${docToSave.dateRange}`
        : `${baseName} — ${formatFlyerTimestamp(createdIso)}`;

      const toSave: FlyerDocument = {
        ...docToSave,
        name: autoName,
        createdAt: createdIso,
        updatedAt: nowIso,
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
        lastSavedSigRef.current = flyerContentSignature(savedDoc);
        setFlyer((prev) =>
          prev.id === savedDoc.id
            ? { ...prev, name: savedDoc.name, createdAt: savedDoc.createdAt, updatedAt: savedDoc.updatedAt }
            : prev
        );
        setSavedFlyers((prev) => {
          const nextList = [savedDoc, ...prev.filter((f) => f.id !== savedDoc.id)];
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextList));
          } catch {
            // ignore
          }
          return nextList;
        });
        setCloudConfigured(Boolean(data.cloudConfigured));
        setLastSavedTime(
          new Date().toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" })
        );
        if (!silent) {
          setSaveMessage(copy.savedOk);
          setTimeout(() => setSaveMessage(""), 3000);
        }
      } catch {
        // ignore network hiccups during background auto-save
      } finally {
        setSaving(false);
      }
    },
    [copy.savedOk, username]
  );

  function handleSaveFlyer() {
    void saveFlyerDoc(flyer, false);
  }

  // Debounced auto-save when Auto-Save is ON and flyer has at least 1 item
  useEffect(() => {
    if (!hydrated || !autoSave || view !== "editor" || flyer.items.length === 0) return;
    const sig = flyerContentSignature(flyer);
    if (sig === lastSavedSigRef.current) return;
    const timer = setTimeout(() => {
      void saveFlyerDoc(flyer, true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [hydrated, autoSave, view, flyer, saveFlyerDoc]);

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
    if (
      !window.confirm(
        `Remove all ${flyer.items.length} products from this flyer? You can press Undo if needed.`
      )
    ) {
      return;
    }
    updateFlyer((prev) => ({
      ...prev,
      items: [],
      layoutId: recommendLayoutWithReason([]).layoutId,
    }));
  }

  function handleGoHome() {
    const hasUnsaved =
      !autoSave &&
      flyer.items.length > 0 &&
      flyerContentSignature(flyer) !== lastSavedSigRef.current;
    if (
      hasUnsaved &&
      !window.confirm("Auto-Save is off and you have unsaved changes. Leave this flyer anyway?")
    ) {
      return;
    }
    setView("home");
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

  function resetCustomForm() {
    setEditingCustomId(null);
    setCustomName("");
    setCustomBrand("Central Pet");
    setCustomCat("Bird");
    setCustomReg("");
    setCustomSale("");
    setCustomSpec("");
    setCustomPhoto("");
    setCustomPhotoName("");
    setShowCustomForm(false);
  }

  function startEditCustomItem(prod: CatalogProduct) {
    setEditingCustomId(prod.id);
    setCustomName(prod.title);
    setCustomBrand(prod.brand || "Central Pet");
    setCustomCat(prod.category || "Bird");
    setCustomReg(String(prod.regularPrice));
    setCustomSale(
      prod.salePrice !== undefined && prod.salePrice !== prod.regularPrice
        ? String(prod.salePrice)
        : ""
    );
    setCustomSpec(prod.sizeOrSpec || "");
    setCustomPhoto(prod.imageUrl || "");
    setCustomPhotoName("");
    setShowCustomForm(true);
  }

  function deleteCustomCatalogItem(id: string) {
    setCustomCatalog((prev) => prev.filter((item) => item.id !== id));
    if (flyer.items.some((item) => item.id === id)) {
      removeFlyerItem(id);
    }
    if (editingCustomId === id) {
      resetCustomForm();
    }
  }

  function handleCustomPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCustomPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleAddCustomItem(e: React.FormEvent) {
    e.preventDefault();
    if (!customName.trim()) return;
    const reg = roundMoney(parseFloat(customReg) || 0);
    const parsedSale = parseFloat(customSale);
    const sale =
      customSale.trim() !== "" && !Number.isNaN(parsedSale)
        ? roundMoney(parsedSale)
        : reg;

    if (editingCustomId) {
      const updatedProduct: CatalogProduct = {
        id: editingCustomId,
        source: "custom",
        title: customName.trim(),
        brand: customBrand.trim() || "Central Pet",
        category: customCat,
        regularPrice: reg,
        salePrice: sale,
        sizeOrSpec: customSpec.trim() || undefined,
        imageUrl: customPhoto || undefined,
      };
      setCustomCatalog((prev) =>
        prev.map((it) => (it.id === editingCustomId ? updatedProduct : it))
      );
      if (flyer.items.some((it) => it.id === editingCustomId)) {
        updateFlyer((prev) => ({
          ...prev,
          items: prev.items.map((it) =>
            it.id === editingCustomId
              ? {
                  ...it,
                  title: updatedProduct.title,
                  brand: updatedProduct.brand,
                  category: updatedProduct.category,
                  regularPrice: updatedProduct.regularPrice,
                  salePrice: sale,
                  sizeOrSpec: updatedProduct.sizeOrSpec,
                  imageUrl: updatedProduct.imageUrl,
                }
              : it
          ),
        }));
      }
      resetCustomForm();
      return;
    }

    const newId = `custom-${Date.now()}`;
    const newCatalogProd: CatalogProduct = {
      id: newId,
      source: "custom",
      title: customName.trim(),
      brand: customBrand.trim() || "Central Pet",
      category: customCat,
      regularPrice: reg,
      salePrice: sale,
      sizeOrSpec: customSpec.trim() || undefined,
      imageUrl: customPhoto || undefined,
    };
    setCustomCatalog((prev) => [newCatalogProd, ...prev]);

    if (flyer.items.length < MAX_ITEMS) {
      const newItem: FlyerItem = {
        id: newId,
        source: "custom",
        title: newCatalogProd.title,
        brand: newCatalogProd.brand,
        category: newCatalogProd.category,
        regularPrice: reg,
        salePrice: sale,
        sizeOrSpec: newCatalogProd.sizeOrSpec,
        imageUrl: newCatalogProd.imageUrl,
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
    resetCustomForm();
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

  const selectedIdSet = useMemo(() => new Set(flyer.items.map((i) => i.id)), [flyer.items]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (showAddedOnly && !selectedIdSet.has(item.id)) return false;
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (catFilter !== "ALL" && item.category !== catFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [catalog, search, catFilter, sourceFilter, showAddedOnly, selectedIdSet]);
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
                  onClick={handleGoHome}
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
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoSave}
                  onClick={() => setAutoSave((v) => !v)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-xs sm:text-sm border cursor-pointer transition ${
                    autoSave
                      ? "bg-emerald-600/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300"
                      : dark
                        ? "bg-slate-800 border-slate-700 text-slate-400"
                        : "bg-slate-100 border-slate-300 text-slate-600"
                  }`}
                >
                  <span
                    className={`inline-block w-2.5 h-2.5 rounded-full ${
                      autoSave ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  <span>{autoSave ? copy.autoSaveOn : copy.autoSaveOff}</span>
                  {autoSave && (saving || lastSavedTime) && (
                    <span className="text-[11px] opacity-80">
                      • {saving ? copy.saving : `${copy.autoSavedAt} ${lastSavedTime}`}
                    </span>
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm border cursor-pointer ${
                dark
                  ? "bg-slate-800 border-sky-700/60 text-sky-200 hover:bg-slate-700"
                  : "bg-sky-50 border-sky-300 text-[#0D47A1] hover:bg-sky-100"
              }`}
            >
              <Languages className="w-4 h-4 text-[#1565C0] dark:text-sky-300" />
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
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-lg">{doc.name}</span>
                        {doc.dateRange?.trim() && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-[#0D47A1] dark:bg-sky-950/70 dark:text-sky-300">
                            {doc.dateRange.trim()}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-slate-500">
                        {doc.items.length} {copy.itemsUnit} • {doc.orientation} •{" "}
                        {formatFlyerTimestamp(doc.createdAt || doc.updatedAt)} ({doc.updatedBy})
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

      {/* 3-STEP EDITOR */}
      {view === "editor" && (
        <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
          {/* Stepper Bar (Hidden when printing) */}
          <nav className="no-print grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                [1, copy.step1],
                [2, `${copy.step2} (${flyer.items.length}/${MAX_ITEMS})`],
                [3, copy.step3],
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
              <EventHeaderEditor
                flyer={flyer}
                lang={lang}
                dark={dark}
                onUpdateFlyer={updateFlyer}
              />
            </section>
          )}

          {/* STEP 2: COMBINED PRODUCTS & PRICING */}
          {step === 2 && (
            <section className={`no-print rounded-2xl border p-5 sm:p-6 space-y-5 ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep2Tab("browse")}
                    className={`px-4 py-2.5 rounded-xl font-extrabold text-sm sm:text-base border-2 cursor-pointer transition ${
                      step2Tab === "browse"
                        ? "bg-[#1565C0] border-[#1565C0] text-white shadow-xs"
                        : "border-slate-300 dark:border-slate-700 hover:border-[#1565C0]"
                    }`}
                  >
                    {copy.browseItemsTab} ({catalog.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep2Tab("pricing")}
                    className={`px-4 py-2.5 rounded-xl font-extrabold text-sm sm:text-base border-2 cursor-pointer transition ${
                      step2Tab === "pricing"
                        ? "bg-[#C62828] border-[#C62828] text-white shadow-xs"
                        : "border-slate-300 dark:border-slate-700 hover:border-[#C62828]"
                    }`}
                  >
                    {copy.selectedPricesTab} ({flyer.items.length}/{MAX_ITEMS})
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {step2Tab === "pricing" && flyer.items.length > 0 && (
                    <button
                      type="button"
                      onClick={resetAllDiscounts}
                      className="px-3.5 py-2.5 rounded-xl border-2 border-amber-500 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {copy.resetAllDiscounts}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={removeAllItems}
                    disabled={flyer.items.length === 0}
                    className="px-3.5 py-2.5 rounded-xl border-2 border-red-600/40 bg-red-600/10 hover:bg-red-600/20 text-red-700 dark:text-red-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                    {copy.removeAll}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep2Tab("browse");
                      if (showCustomForm) {
                        resetCustomForm();
                      } else {
                        setEditingCustomId(null);
                        setShowCustomForm(true);
                      }
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-green-800 text-white font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {copy.addCustomItemBtn}
                  </button>
                </div>
              </div>

              {step2Tab === "browse" && (
                <div className="space-y-5">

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
                    type="text"
                    inputMode="decimal"
                    placeholder={copy.customItemReg}
                    value={customReg}
                    onChange={(e) => {
                      if (/^\d*\.?\d*$/.test(e.target.value)) setCustomReg(e.target.value);
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder={copy.customItemSale}
                    value={customSale}
                    onChange={(e) => {
                      if (/^\d*\.?\d*$/.test(e.target.value)) setCustomSale(e.target.value);
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <input
                    placeholder={copy.customItemSpec}
                    value={customSpec}
                    onChange={(e) => setCustomSpec(e.target.value)}
                    className={`px-3.5 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                    <span className="text-sm font-bold">{copy.customItemPhoto}:</span>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold text-sm shadow-xs cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {customPhoto ? copy.changePhotoBtn : copy.choosePhotoBtn}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCustomPhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    {customPhoto && (
                      <div className="flex items-center gap-2">
                        <img
                          src={customPhoto}
                          alt="Preview"
                          className="w-10 h-10 object-contain rounded-lg bg-white border border-slate-300 p-0.5"
                        />
                        {customPhotoName && (
                          <span className="text-xs font-semibold text-slate-500 max-w-[140px] truncate">
                            {customPhotoName}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setCustomPhoto("");
                            setCustomPhotoName("");
                          }}
                          aria-label="Remove photo"
                          className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {editingCustomId && (
                      <button
                        type="button"
                        onClick={resetCustomForm}
                        className="py-2.5 px-3.5 rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-sm cursor-pointer"
                      >
                        {copy.cancelEdit}
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#2E7D32] hover:bg-green-800 text-white font-extrabold text-base cursor-pointer"
                    >
                      {editingCustomId ? copy.saveCustomSubmit : copy.addCustomSubmit}
                    </button>
                  </div>
                </form>
              )}

              {/* Search & Filter Controls */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={copy.searchPlaceholder.replace("466", String(catalog.length))}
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
                    setSourceFilter(e.target.value as "all" | "shopify" | "drive" | "custom")
                  }
                  className={`px-4 py-3 rounded-xl border text-base font-semibold ${inputBg}`}
                >
                  <option value="all">{copy.allSources} ({catalog.length})</option>
                  <option value="custom">{copy.customSource} ({customCatalog.length})</option>
                  <option value="shopify">{copy.shopifySource}</option>
                  <option value="drive">{copy.driveSource}</option>
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddedOnly((v) => !v)}
                  className={`px-4 py-3 rounded-xl border-2 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition ${
                    showAddedOnly
                      ? "bg-[#1565C0] border-[#1565C0] text-white shadow-xs"
                      : dark
                        ? "border-slate-700 bg-slate-800 text-slate-200 hover:border-[#1565C0]"
                        : "border-slate-300 bg-white text-slate-800 hover:border-[#1565C0]"
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {copy.onFlyerOnly} ({flyer.items.length})
                  </span>
                </button>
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
                  const isCustom = prod.source === "custom";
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
                          {prod.title.replace(/^[\s\-–—]+/, "")}
                        </div>
                        {prod.sizeOrSpec && (
                          <div className="text-xs font-semibold text-slate-500 truncate">
                            {prod.sizeOrSpec}
                          </div>
                        )}
                        <div className="font-black text-base text-[#1565C0] dark:text-sky-400 mt-0.5">
                          {formatCad(prod.regularPrice)}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => addCatalogProduct(prod)}
                          disabled={!isAdded && flyer.items.length >= MAX_ITEMS}
                          className={`px-3.5 py-2 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-40 ${
                            isAdded
                              ? "bg-[#C62828] text-white"
                              : "bg-[#1565C0] hover:bg-[#0D47A1] text-white"
                          }`}
                        >
                          {isAdded ? copy.removeItem : copy.addItem}
                        </button>
                        {isCustom && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditCustomItem(prod)}
                              title={copy.editItem}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              {copy.editItem}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCustomCatalogItem(prod.id)}
                              title={copy.deleteCustomItem}
                              className="p-1.5 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
                </div>
              )}

              {step2Tab === "pricing" && (
                <div className="space-y-6">

              {/* Blanket Discount Bar */}
              <div
                className={`p-4 rounded-xl border-2 border-[#1565C0]/40 space-y-3 ${
                  dark ? "bg-slate-800/60" : "bg-sky-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-extrabold text-lg text-[#0D47A1] dark:text-sky-300">
                    <Percent className="w-5 h-5" />
                    {copy.blanketTitle}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAdvancedPricing((v) => !v)}
                    className="flex items-center gap-1.5 text-xs font-extrabold text-[#1565C0] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    <span>
                      {showAdvancedPricing ? copy.hideAdvancedRowCol : copy.advancedRowCol}
                    </span>
                    {showAdvancedPricing ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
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
                </div>

                {showAdvancedPricing && (
                  <div className="pt-3 border-t border-[#1565C0]/20 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={targetRow}
                          onChange={(e) => setTargetRow(Number(e.target.value))}
                          className={`px-3 py-2 rounded-xl border text-sm font-bold ${inputBg}`}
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
                          className="px-3.5 py-2 rounded-xl bg-[#1565C0] text-white font-bold text-sm cursor-pointer"
                        >
                          {copy.applyRow}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <select
                          value={targetCol}
                          onChange={(e) => setTargetCol(Number(e.target.value))}
                          className={`px-3 py-2 rounded-xl border text-sm font-bold ${inputBg}`}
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
                          className="px-3.5 py-2 rounded-xl bg-[#2E7D32] text-white font-bold text-sm cursor-pointer"
                        >
                          {copy.applyCol}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 min-w-[200px]">
                      <label
                        htmlFor="col-slider"
                        className="text-xs font-extrabold whitespace-nowrap"
                      >
                        {copy.columnsSliderLabel}:{" "}
                        <span className="text-[#1565C0] dark:text-sky-400 text-sm">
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
                          className="w-full accent-[#1565C0] cursor-pointer h-2"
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
                )}
              </div>

              {/* Search selected items on Pricing page */}
              {flyer.items.length > 0 && (
                <div className="relative max-w-md">
                  <Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={pricingSearch}
                    onChange={(e) => setPricingSearch(e.target.value)}
                    placeholder={copy.pricingSearchPlaceholder}
                    className={`w-full pl-11 pr-9 py-2.5 rounded-xl border text-base ${inputBg}`}
                  />
                  {pricingSearch && (
                    <button
                      type="button"
                      onClick={() => setPricingSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-2.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Editable Item Grid with Image Previews + Reset Discount */}
              {flyer.items.length === 0 ? (
                <p className="text-center text-slate-500 py-8">
                  Switch to Browse &amp; Add Items above to select products first.
                </p>
              ) : (
                <div
                  className="grid gap-3"
                  style={{
                    gridTemplateColumns: `repeat(${pricingCols}, minmax(0, 1fr))`,
                  }}
                >
                  {flyer.items
                    .map((item, idx) => ({ item, idx }))
                    .filter(({ item }) => {
                      const q = pricingSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        item.title.toLowerCase().includes(q) ||
                        item.brand.toLowerCase().includes(q) ||
                        item.category.toLowerCase().includes(q) ||
                        (item.sizeOrSpec || "").toLowerCase().includes(q)
                      );
                    })
                    .map(({ item, idx }) => {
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
                              {showAdvancedPricing ? `R${rowNum} • C${colNum}` : `#${idx + 1}`}
                            </span>
                            <div className="flex items-center gap-2">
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
                              <button
                                type="button"
                                onClick={() => removeFlyerItem(item.id)}
                                className="text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                                title={copy.removeItem}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                {copy.removeItem}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setInspectedItemId(item.id)}
                              title="View product details"
                              className="shrink-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1565C0] hover:opacity-90 cursor-pointer"
                            >
                              <ItemThumb
                                imageUrl={item.imageUrl}
                                category={item.category}
                                title={item.title}
                                sizeClass="w-14 h-14"
                              />
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-bold text-slate-500 truncate">
                                {item.brand}
                              </div>
                              <div className="font-extrabold text-sm leading-snug line-clamp-2">
                                {item.title}
                              </div>
                              {item.sizeOrSpec && (
                                <div className="text-xs font-semibold text-[#1565C0] dark:text-sky-400 truncate mt-0.5">
                                  {item.sizeOrSpec}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-500">
                                {copy.regularPrice}
                              </label>
                              <DecimalInput
                                value={item.regularPrice}
                                emptyFallback={0}
                                onCommit={(val) => {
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
                              <DecimalInput
                                value={item.salePrice}
                                emptyFallback={item.regularPrice}
                                onCommit={(val) => {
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
                </div>
              )}
            </section>
          )}

          {/* STEP 3: SMART LAYOUT, PREVIEW & PRINT PDF */}
          {step === 3 && (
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
                          className={`px-3.5 py-2 rounded-xl border-2 font-bold text-sm flex items-center gap-2.5 cursor-pointer ${
                            flyer.orientation === val
                              ? "bg-[#1565C0] border-[#1565C0] text-white"
                              : "border-slate-300 dark:border-slate-700 hover:border-[#1565C0]"
                          }`}
                        >
                          <OrientationShapeIcon
                            orientation={val}
                            active={flyer.orientation === val}
                          />
                          <span>{label}</span>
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

                {/* Collapsible Event & Header Editor directly on Preview Page */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowPreviewHeaderEditor((v) => !v)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer transition ${
                      showPreviewHeaderEditor
                        ? "border-[#1565C0] bg-sky-50 text-[#0D47A1] dark:bg-blue-950/70 dark:text-sky-300"
                        : "border-slate-300 dark:border-slate-700 hover:border-[#1565C0]"
                    }`}
                  >
                    <Pencil className="w-4 h-4" />
                    <span>
                      {showPreviewHeaderEditor ? copy.hideHeaderToggle : copy.editHeaderToggle}
                    </span>
                    {showPreviewHeaderEditor ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {showPreviewHeaderEditor && (
                    <div
                      className={`p-4 rounded-xl border ${
                        dark
                          ? "border-slate-700 bg-slate-800/40"
                          : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      <EventHeaderEditor
                        flyer={flyer}
                        lang={lang}
                        dark={dark}
                        compact
                        onUpdateFlyer={updateFlyer}
                      />
                    </div>
                  )}
                </div>

                {/* Pre-Export Business Owner Sanity Check */}
                {(() => {
                  const badPriceItems = flyer.items.filter(
                    (it) => it.regularPrice > 0 && it.salePrice > it.regularPrice
                  );
                  const missingPhotoItems = flyer.items.filter((it) => !it.imageUrl);
                  const missingDate = !flyer.dateRange.trim();
                  if (
                    badPriceItems.length === 0 &&
                    missingPhotoItems.length === 0 &&
                    !missingDate
                  ) {
                    return null;
                  }
                  const jumpToPricing = (filterText = "") => {
                    setPricingSearch(filterText);
                    setStep2Tab("pricing");
                    setStep(2);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  };
                  return (
                    <div className="rounded-xl border border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-3 text-xs font-bold text-amber-900 dark:text-amber-200 space-y-1.5">
                      <div className="font-extrabold">Pre-Print Check:</div>
                      {badPriceItems.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-red-700 dark:text-red-300">
                          <span>
                            • Sale price is higher than regular price on:{" "}
                            {badPriceItems
                              .slice(0, 3)
                              .map((it) => it.title)
                              .join(", ")}
                            {badPriceItems.length > 3
                              ? ` (+${badPriceItems.length - 3} more)`
                              : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              jumpToPricing(
                                badPriceItems.length === 1 ? badPriceItems[0].title : ""
                              )
                            }
                            className="underline font-extrabold hover:opacity-80 cursor-pointer"
                          >
                            Fix in Prices →
                          </button>
                        </div>
                      )}
                      {missingPhotoItems.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span>
                            • Using category icon (no photo):{" "}
                            {missingPhotoItems
                              .slice(0, 3)
                              .map((it) => it.title)
                              .join(", ")}
                            {missingPhotoItems.length > 3
                              ? ` (+${missingPhotoItems.length - 3} more)`
                              : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              jumpToPricing(
                                missingPhotoItems.length === 1 ? missingPhotoItems[0].title : ""
                              )
                            }
                            className="underline font-extrabold text-[#1565C0] dark:text-sky-300 hover:opacity-80 cursor-pointer"
                          >
                            Review items →
                          </button>
                        </div>
                      )}
                      {missingDate && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span>• Sale dates are blank (optional)</span>
                          <button
                            type="button"
                            onClick={() => setShowPreviewHeaderEditor(true)}
                            className="underline font-extrabold text-[#1565C0] dark:text-sky-300 hover:opacity-80 cursor-pointer"
                          >
                            Add Sale Dates →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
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
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
              className="px-5 py-3.5 rounded-xl border-2 border-slate-300 dark:border-slate-700 font-extrabold text-base flex items-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              {copy.prevStep}
            </button>
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3))}
                className="px-6 py-3.5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white font-extrabold text-base flex items-center gap-2 shadow-md cursor-pointer"
              >
                {copy.nextStep}
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </main>
      )}

      {inspectedItem && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectedItemId(null)}
        >
          <div
            className={`w-full max-w-lg rounded-2xl border p-5 sm:p-6 shadow-2xl space-y-4 ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  {inspectedItem.brand} • {inspectedItem.category}
                </div>
                <h3 className="text-xl font-black leading-snug mt-0.5">
                  {inspectedItem.title}
                </h3>
                {inspectedItem.sizeOrSpec && (
                  <div className="text-sm font-bold text-[#1565C0] dark:text-sky-400 mt-1">
                    {inspectedItem.sizeOrSpec}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspectedItemId(null)}
                aria-label="Close"
                className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-center bg-white rounded-xl border border-slate-200 p-4">
              {inspectedItem.imageUrl ? (
                <img
                  src={inspectedItem.imageUrl}
                  alt={inspectedItem.title}
                  className="max-h-60 w-auto object-contain"
                />
              ) : (
                <img
                  src={CATEGORY_ICONS[inspectedItem.category] || CATEGORY_ICONS.Other}
                  alt={inspectedItem.category}
                  className="w-28 h-28 object-contain"
                />
              )}
            </div>

            {inspectedItem.highlights && inspectedItem.highlights.length > 0 && (
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                {inspectedItem.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}

            {(() => {
              const p = calcItemPricing(inspectedItem.regularPrice, inspectedItem.salePrice);
              return (
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">
                        {copy.regularPrice}
                      </label>
                      <DecimalInput
                        value={inspectedItem.regularPrice}
                        emptyFallback={0}
                        onCommit={(val) => {
                          updateFlyer((prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === inspectedItem.id ? { ...it, regularPrice: val } : it
                            ),
                          }));
                        }}
                        className={`w-full px-3 py-2 rounded-xl border text-base font-bold ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#C62828] mb-1">
                        {copy.salePrice}
                      </label>
                      <DecimalInput
                        value={inspectedItem.salePrice}
                        emptyFallback={inspectedItem.regularPrice}
                        onCommit={(val) => {
                          updateFlyer((prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === inspectedItem.id ? { ...it, salePrice: val } : it
                            ),
                          }));
                        }}
                        className={`w-full px-3 py-2 rounded-xl border-2 border-[#C62828] text-base font-black ${inputBg}`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {p.hasDiscount && (
                        <>
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-sm">
                            {copy.youSave}: {formatCad(p.savings)} ({p.percentOff}% OFF)
                          </span>
                          <button
                            type="button"
                            onClick={() => resetItemDiscount(inspectedItem.id)}
                            className="px-3 py-1.5 rounded-xl border border-amber-500/60 text-amber-700 dark:text-amber-300 font-bold text-xs flex items-center gap-1 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            {copy.resetDiscount}
                          </button>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          removeFlyerItem(inspectedItem.id);
                          setInspectedItemId(null);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#C62828] hover:bg-[#B71C1C] text-white font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        {copy.removeItem}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (document.activeElement instanceof HTMLElement) {
                            document.activeElement.blur();
                          }
                          setInspectedItemId(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-green-800 text-white font-extrabold text-sm flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        {copy.savePricing}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={copy.backToTop}
          title={copy.backToTop}
          className="no-print fixed bottom-20 right-5 z-40 w-12 h-12 rounded-full bg-[#1565C0] hover:bg-[#0D47A1] text-white shadow-lg border-2 border-white/30 flex items-center justify-center transition cursor-pointer"
        >
          <ArrowUp className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}

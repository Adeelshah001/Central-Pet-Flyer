import shopifyRaw from "@/data/shopify-catalog.json";
import driveRaw from "@/data/drive-catalog.json";
import type { CatalogProduct, FlyerItem } from "./types";

interface RawShopifyProduct {
  id: string;
  title: string;
  vendor?: string;
  category?: string;
  price: number;
  compareAtPrice?: number | null;
  variantTitle?: string;
  imageUrl?: string;
  available?: boolean;
}

interface RawDriveProduct {
  id: string;
  title: string;
  brand?: string;
  category?: string;
  regularPrice: number;
  salePrice?: number;
  sizeOrSpec?: string;
  highlights?: string[];
  driveFileId?: string;
  filename?: string;
}

export function getMasterCatalog(): CatalogProduct[] {
  const driveItems: CatalogProduct[] = (driveRaw as RawDriveProduct[]).map((d) => ({
    id: `drive-${d.id}`,
    source: "drive",
    title: d.title,
    brand: d.brand || "Central Pet",
    category: d.category || "Other",
    regularPrice: Number(d.regularPrice) || 0,
    salePrice: d.salePrice ? Number(d.salePrice) : undefined,
    sizeOrSpec: d.sizeOrSpec || "",
    highlights: d.highlights || [],
    imageUrl: `/assets/products/drive-${d.id}.png`,
    available: true,
  }));

  const shopifyProducts = (shopifyRaw as { products: RawShopifyProduct[] }).products || [];
  const shopifyItems: CatalogProduct[] = shopifyProducts.map((s) => {
    const reg =
      s.compareAtPrice && s.compareAtPrice > s.price
        ? Number(s.compareAtPrice)
        : Number(s.price) || 0;
    const sale =
      s.compareAtPrice && s.compareAtPrice > s.price ? Number(s.price) : undefined;
    return {
      id: s.id,
      source: "shopify",
      title: s.title,
      brand: s.vendor || "Central Pet Inc.",
      category: s.category || "Other",
      regularPrice: reg,
      salePrice: sale,
      sizeOrSpec: s.variantTitle || "",
      imageUrl: s.imageUrl || `/assets/products/${s.id}.png`,
      available: s.available !== false,
    };
  });

  return [...driveItems, ...shopifyItems];
}

export function roundMoney(value: number): number {
  return Math.max(0, Math.round((value + Number.EPSILON) * 100) / 100);
}

export function calcItemPricing(regularPrice: number, salePrice: number) {
  const reg = roundMoney(regularPrice);
  const sale = roundMoney(salePrice);
  const hasDiscount = reg > sale && sale > 0;
  const savings = hasDiscount ? roundMoney(reg - sale) : 0;
  const percentOff = hasDiscount && reg > 0 ? Math.round((savings / reg) * 100) : 0;
  return { reg, sale, hasDiscount, savings, percentOff };
}

export function applyDiscountToPrice(
  regularPrice: number,
  mode: "percent" | "dollar",
  amount: number
): number {
  const cleanAmount = Math.max(0, Number(amount) || 0);
  if (mode === "percent") {
    const pct = Math.min(99, cleanAmount);
    return roundMoney(regularPrice * (1 - pct / 100));
  }
  return roundMoney(Math.max(0.01, regularPrice - cleanAmount));
}

export function applyBlanketDiscount(
  items: FlyerItem[],
  columns: number,
  scope: { type: "all" } | { type: "row"; index: number } | { type: "col"; index: number },
  mode: "percent" | "dollar",
  amount: number
): FlyerItem[] {
  const cols = Math.max(1, columns);
  return items.map((item, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const matches =
      scope.type === "all" ||
      (scope.type === "row" && row === scope.index) ||
      (scope.type === "col" && col === scope.index);
    if (!matches) return item;
    return {
      ...item,
      salePrice: applyDiscountToPrice(item.regularPrice, mode, amount),
    };
  });
}

export function formatCad(amount: number): string {
  return `$${roundMoney(amount).toFixed(2)}`;
}

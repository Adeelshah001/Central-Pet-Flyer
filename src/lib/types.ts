export type UiLang = "en" | "ur";

export type ProductSource = "shopify" | "drive" | "custom";

export interface CatalogProduct {
  id: string;
  source: ProductSource;
  title: string;
  brand: string;
  category: string;
  regularPrice: number;
  salePrice?: number;
  sizeOrSpec?: string;
  highlights?: string[];
  imageUrl?: string;
  available?: boolean;
}

export interface FlyerItem {
  id: string;
  source: ProductSource;
  title: string;
  brand: string;
  category: string;
  regularPrice: number;
  salePrice: number;
  sizeOrSpec?: string;
  highlights?: string[];
  imageUrl?: string;
  badgeText?: string;
}

export type LayoutTemplateId =
  | "spotlight"
  | "feature-cards"
  | "dynamic-circular"
  | "category-flyer"
  | "promo-cover"
  | "blowout-circular"
  | "split-deals"
  | "mega-grid";

export type PageOrientation = "portrait" | "landscape" | "square";

export interface EventPreset {
  id: string;
  label: string;
  group: "Canadian Holidays" | "Islamic Holidays" | "Store Events";
  bannerSvg: string;
  bannerPng: string;
  accentColor: string;
  defaultSubtitle: string;
  texturePng?: string;
}

export interface WordArtStyle {
  id: string;
  label: string;
  recommended?: boolean;
  framePng: string;
  bgClass: string;
  textClass: string;
  subtitleClass: string;
}

export type CircularThemeId =
  | "auto"
  | "navy-royal"
  | "christmas"
  | "crimson-navy"
  | "forest-gold"
  | "charcoal-gold"
  | "burgundy-gold";

export interface FlyerDocument {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt: string;
  updatedBy: string;
  eventMode: "preset" | "custom";
  presetId: string;
  presetTitle?: string;
  customTitle: string;
  wordArtStyleId: string;
  headerThemeId?: CircularThemeId;
  subtitle: string;
  dateRange: string;
  promoNote: string;
  layoutId: LayoutTemplateId;
  orientation: PageOrientation;
  logoVariant: "parrot" | "full" | "multi-pet";
  items: FlyerItem[];
}

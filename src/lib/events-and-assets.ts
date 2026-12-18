import type { EventPreset, LayoutTemplateId, WordArtStyle } from "./types";

export const STORE_INFO = {
  name: "Central Pet Inc.",
  phone: "(416) 750-0277",
  email: "support@centralpetinc.com",
  website: "centralpetinc.com",
  locations: [
    {
      name: "Agincourt Mall",
      address: "3850 Sheppard Ave. E, Unit 60, Scarborough, ON M1T 3L4",
      hours: "Mon–Fri 11am–7pm | Sat 11am–6pm | Sun 12pm–5pm",
    },
    {
      name: "Eglinton Store",
      address: "1921 Eglinton Ave. E, Unit 8A, Scarborough, ON M1L 2L6",
      hours: "Mon–Sun 11am–7pm",
    },
  ],
};

export const STORE_LOGOS = {
  parrot: {
    label: "Official Parrot Logo",
    src: "/assets/logos/official-parrot-logo.png",
  },
  full: {
    label: "Central Pet Full Logo",
    src: "/assets/logos/logo-central-pet-full.png",
  },
  "multi-pet": {
    label: "Official Multi-Pet Logo",
    src: "/assets/logos/official-multi-pet-logo.png",
  },
} as const;

export const CATEGORY_ICONS: Record<string, string> = {
  Bird: "/assets/icons/icon-bird-v2.png",
  "Live Birds": "/assets/icons/icon-bird-v2.png",
  Aquatic: "/assets/icons/icon-aquatic-v2.png",
  Dog: "/assets/icons/icon-dog-v2.png",
  Cat: "/assets/icons/icon-cat-v2.png",
  Reptile: "/assets/icons/icon-reptile-v2.png",
  "Small Animal": "/assets/icons/icon-small-animal-v2.png",
  Other: "/assets/icons/icon-pickup-bag-v2.png",
};

export const EVENT_PRESETS: EventPreset[] = [
  // Canadian Holidays
  {
    id: "new-years",
    label: "New Year's Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-new-years.svg",
    bannerPng: "/assets/banners/banner-new-years-v2.png",
    accentColor: "#0D47A1",
    defaultSubtitle: "Ring in the New Year with Huge Pet Savings!",
    texturePng: "/assets/textures/texture-anniversary-confetti-v2.png",
  },
  {
    id: "family-day",
    label: "Family Day Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-family-day.svg",
    bannerPng: "/assets/banners/banner-family-day-v2.png",
    accentColor: "#1565C0",
    defaultSubtitle: "Celebrate Every Member of the Family — Pets Included!",
  },
  {
    id: "valentines",
    label: "Valentine's Day Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-valentines.svg",
    bannerPng: "/assets/banners/banner-valentines-v2.png",
    accentColor: "#C62828",
    defaultSubtitle: "Show Your Pets Some Extra Love This Valentine's!",
  },
  {
    id: "easter-spring",
    label: "Easter & Spring Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-easter-spring.svg",
    bannerPng: "/assets/banners/banner-easter-spring-v2.png",
    accentColor: "#2E7D32",
    defaultSubtitle: "Fresh Spring Savings Across All Pet Departments!",
  },
  {
    id: "victoria-day",
    label: "Victoria Day Long Weekend",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-victoria-day.svg",
    bannerPng: "/assets/banners/banner-victoria-day-v2.png",
    accentColor: "#1565C0",
    defaultSubtitle: "May Two-Four Long Weekend Specials!",
  },
  {
    id: "canada-day",
    label: "Canada Day Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-canada-day.svg",
    bannerPng: "/assets/banners/banner-canada-day-v2.png",
    accentColor: "#C62828",
    defaultSubtitle: "Proudly Serving Scarborough Pet Lovers!",
  },
  {
    id: "civic-holiday",
    label: "Civic Holiday Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-civic-holiday.svg",
    bannerPng: "/assets/banners/banner-civic-holiday-v2.png",
    accentColor: "#1565C0",
    defaultSubtitle: "August Long Weekend In-Store & Pickup Deals!",
  },
  {
    id: "back-to-school",
    label: "Back to School Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-back-to-school.svg",
    bannerPng: "/assets/banners/banner-back-to-school-v2.png",
    accentColor: "#0D47A1",
    defaultSubtitle: "Stock Up on Pet Essentials for Fall!",
  },
  {
    id: "labour-day",
    label: "Labour Day Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-labour-day.svg",
    bannerPng: "/assets/banners/banner-labour-day-v2.png",
    accentColor: "#0D47A1",
    defaultSubtitle: "End-of-Summer Savings While Supplies Last!",
  },
  {
    id: "thanksgiving",
    label: "Thanksgiving Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-thanksgiving.svg",
    bannerPng: "/assets/banners/banner-thanksgiving-v2.png",
    accentColor: "#B71C1C",
    defaultSubtitle: "Thankful for Our Amazing Pet Community!",
  },
  {
    id: "halloween",
    label: "Halloween Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-halloween.svg",
    bannerPng: "/assets/banners/banner-halloween-v2.png",
    accentColor: "#C62828",
    defaultSubtitle: "Treats (No Tricks!) on Food, Cages & Accessories!",
  },
  {
    id: "black-friday",
    label: "Black Friday Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-black-friday.svg",
    bannerPng: "/assets/banners/banner-black-friday-v2.png",
    accentColor: "#111827",
    defaultSubtitle: "Our Biggest Door-Crasher Deals of the Year!",
  },
  {
    id: "cyber-monday",
    label: "Cyber Monday Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-cyber-monday.svg",
    bannerPng: "/assets/banners/banner-cyber-monday-v2.png",
    accentColor: "#0D47A1",
    defaultSubtitle: "Extended Online & In-Store Specials!",
  },
  {
    id: "christmas",
    label: "Christmas & Holiday Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-christmas.svg",
    bannerPng: "/assets/banners/banner-christmas-v2.png",
    accentColor: "#B71C1C",
    defaultSubtitle: "Holiday Gifts & Essentials for Every Pet!",
  },
  {
    id: "boxing-week",
    label: "Boxing Week Sale",
    group: "Canadian Holidays",
    bannerSvg: "/assets/banners/banner-boxing-week.svg",
    bannerPng: "/assets/banners/banner-boxing-week-v2.png",
    accentColor: "#C62828",
    defaultSubtitle: "Massive Year-End Boxing Week Clearance!",
  },

  // Islamic Holidays
  {
    id: "ramadan",
    label: "Ramadan Sale",
    group: "Islamic Holidays",
    bannerSvg: "/assets/banners/banner-ramadan.svg",
    bannerPng: "/assets/banners/banner-ramadan-v2.png",
    accentColor: "#0D47A1",
    defaultSubtitle: "Ramadan Mubarak — Special Community Savings!",
    texturePng: "/assets/textures/texture-eid-geometric-v2.png",
  },
  {
    id: "eid-al-fitr",
    label: "Eid al-Fitr Sale",
    group: "Islamic Holidays",
    bannerSvg: "/assets/banners/banner-eid-al-fitr.svg",
    bannerPng: "/assets/banners/banner-eid-al-fitr-v2.png",
    accentColor: "#2E7D32",
    defaultSubtitle: "Eid Mubarak — Celebrate with Special Pet Deals!",
    texturePng: "/assets/textures/texture-eid-geometric-v2.png",
  },
  {
    id: "eid-al-adha",
    label: "Eid al-Adha Sale",
    group: "Islamic Holidays",
    bannerSvg: "/assets/banners/banner-eid-al-adha.svg",
    bannerPng: "/assets/banners/banner-eid-al-adha-v2.png",
    accentColor: "#2E7D32",
    defaultSubtitle: "Eid Mubarak — Festive Savings at Both Locations!",
    texturePng: "/assets/textures/texture-eid-geometric-v2.png",
  },

  // Store Events (Anniversary is strictly generic — no founding year)
  {
    id: "anniversary",
    label: "Anniversary Sale",
    group: "Store Events",
    bannerSvg: "/assets/banners/banner-anniversary.svg",
    bannerPng: "/assets/banners/banner-anniversary-v2.png",
    accentColor: "#1565C0",
    defaultSubtitle: "Celebrating Years of Serving Toronto & Scarborough Pet Lovers!",
    texturePng: "/assets/textures/texture-anniversary-confetti-v2.png",
  },
  {
    id: "mega-sale",
    label: "Mega Store Sale",
    group: "Store Events",
    bannerSvg: "/assets/banners/banner-mega-sale.svg",
    bannerPng: "/assets/banners/banner-mega-sale-v2.png",
    accentColor: "#C62828",
    defaultSubtitle: "Unbeatable In-Store & Pickup Savings!",
  },
  {
    id: "flash-sale",
    label: "Flash Sale",
    group: "Store Events",
    bannerSvg: "/assets/banners/banner-flash-sale.svg",
    bannerPng: "/assets/banners/banner-flash-sale-v2.png",
    accentColor: "#B71C1C",
    defaultSubtitle: "Limited-Time Specials — Hurry While Stock Lasts!",
  },
  {
    id: "clearance",
    label: "Clearance Blowout",
    group: "Store Events",
    bannerSvg: "/assets/banners/banner-clearance.svg",
    bannerPng: "/assets/banners/banner-clearance-v2.png",
    accentColor: "#C62828",
    defaultSubtitle: "Final Markdowns — Everything Must Go!",
  },
];

export const WORD_ART_STYLES: WordArtStyle[] = [
  {
    id: "classic-blue",
    label: "Central Pet Classic",
    recommended: true,
    framePng: "/assets/wordart-frames/frame-01-central-pet-classic-v2.png",
    bgClass: "from-[#0D47A1] via-[#1565C0] to-[#0D47A1]",
    textClass: "text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.45)] tracking-tight uppercase",
    subtitleClass: "bg-[#FBC02D] text-[#111827]",
  },
  {
    id: "mega-burst",
    label: "Mega Retail Burst",
    framePng: "/assets/wordart-frames/frame-02-mega-retail-burst-v2.png",
    bgClass: "from-[#B71C1C] via-[#C62828] to-[#991B1B]",
    textClass: "text-[#FBC02D] drop-shadow-[0_4px_0_rgba(0,0,0,0.6)] uppercase italic",
    subtitleClass: "bg-white text-[#B71C1C]",
  },
  {
    id: "modern-pill",
    label: "Clean Modern Pill",
    framePng: "/assets/wordart-frames/frame-03-clean-modern-pill-v2.png",
    bgClass: "from-[#1565C0] to-[#0EA5E9]",
    textClass: "text-white tracking-wide uppercase",
    subtitleClass: "bg-[#99D5CF] text-[#0D47A1]",
  },
  {
    id: "festive-gold",
    label: "Festive Gold Arch",
    framePng: "/assets/wordart-frames/frame-04-festive-gold-arch-v2.png",
    bgClass: "from-[#0F3D2E] via-[#1B5E20] to-[#0F3D2E]",
    textClass: "text-[#FDE047] drop-shadow-[0_3px_0_rgba(0,0,0,0.5)] uppercase",
    subtitleClass: "bg-[#FBC02D] text-[#111827]",
  },
  {
    id: "black-friday-strip",
    label: "Door-Crasher Dark",
    framePng: "/assets/wordart-frames/frame-05-black-friday-strip-v2.png",
    bgClass: "from-[#111827] via-[#1F2937] to-[#111827]",
    textClass: "text-[#FBC02D] drop-shadow-[0_3px_0_rgba(198,40,40,0.9)] uppercase",
    subtitleClass: "bg-[#C62828] text-white",
  },
  {
    id: "seasonal-nature",
    label: "Seasonal Fresh",
    framePng: "/assets/wordart-frames/frame-06-seasonal-nature-v2.png",
    bgClass: "from-[#2E7D32] via-[#15803D] to-[#0D9488]",
    textClass: "text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] uppercase",
    subtitleClass: "bg-[#FEF08A] text-[#14532D]",
  },
];

export const LAYOUT_TEMPLATES: {
  id: LayoutTemplateId;
  label: string;
  rangeLabel: string;
  description: string;
  min: number;
  max: number;
}[] = [
  {
    id: "spotlight",
    label: "Spotlight Poster",
    rangeLabel: "1 item",
    description: "Hero poster with big product photo, highlights, and large savings starburst.",
    min: 1,
    max: 1,
  },
  {
    id: "feature-cards",
    label: "Feature Cards",
    rangeLabel: "2–6 items",
    description: "Spacious 2-column cards with large readable prices and savings badges.",
    min: 2,
    max: 6,
  },
  {
    id: "category-flyer",
    label: "Category Flyer",
    rangeLabel: "7–16 items",
    description: "Grouped by pet department with category divider bars and crisp 3–4 column cards.",
    min: 7,
    max: 16,
  },
  {
    id: "mega-grid",
    label: "Mega Blowout Grid",
    rangeLabel: "17–50 items",
    description: "High-density retail grid that fits large storewide sales across 1–2+ print pages.",
    min: 17,
    max: 50,
  },
];

export function recommendLayout(itemCount: number): LayoutTemplateId {
  if (itemCount <= 1) return "spotlight";
  if (itemCount <= 6) return "feature-cards";
  if (itemCount <= 16) return "category-flyer";
  return "mega-grid";
}

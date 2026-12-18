import fs from "node:fs";
import path from "node:path";

const STORE_ORIGIN = "https://centralpetinc.com";
const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const LOGO_DIR = path.join(ROOT, "public", "assets", "logos");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(LOGO_DIR, { recursive: true });

function inferCategory(product) {
  const hay = [
    product.product_type || "",
    ...(Array.isArray(product.tags) ? product.tags : [product.tags || ""]),
    product.title || "",
  ]
    .join(" ")
    .toLowerCase();

  if (hay.includes("live bird") || hay.includes("budgie") || hay.includes("cockatiel") || hay.includes("conure") || hay.includes("canary") || hay.includes("finch")) {
    if (hay.includes("live") || product.product_type?.toLowerCase().includes("live")) return "Live Birds";
  }
  if (hay.includes("bird") || hay.includes("parrot") || hay.includes("aviary") || hay.includes("perch") || hay.includes("cage")) return "Bird";
  if (hay.includes("aquarium") || hay.includes("fish") || hay.includes("filter") || hay.includes("aquatic") || hay.includes("betta") || hay.includes("reef") || hay.includes("water")) return "Aquatic";
  if (hay.includes("reptile") || hay.includes("terrarium") || hay.includes("gecko") || hay.includes("turtle") || hay.includes("uvb") || hay.includes("heat lamp")) return "Reptile";
  if (hay.includes("small animal") || hay.includes("hamster") || hay.includes("rabbit") || hay.includes("guinea pig") || hay.includes("ferret") || hay.includes("chinchilla")) return "Small Animal";
  if (hay.includes("cat") || hay.includes("kitten") || hay.includes("litter") || hay.includes("feline")) return "Cat";
  if (hay.includes("dog") || hay.includes("puppy") || hay.includes("canine") || hay.includes("leash")) return "Dog";
  return "Other";
}

async function fetchAllProducts() {
  const products = [];
  let page = 1;
  while (true) {
    const url = `${STORE_ORIGIN}/products.json?limit=250&page=${page}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "CentralPetFlyerSync/1.0" },
    });
    if (!res.ok) {
      throw new Error(`Shopify fetch failed on page ${page}: ${res.status}`);
    }
    const json = await res.json();
    const batch = json.products || [];
    if (batch.length === 0) break;

    for (const p of batch) {
      const variants = p.variants || [];
      const firstAvailable = variants.find((v) => v.available) || variants[0] || {};
      const price = parseFloat(firstAvailable.price || "0") || 0;
      const compareAt = parseFloat(firstAvailable.compare_at_price || "0") || null;
      const imageUrl = p.images?.[0]?.src || "";

      products.push({
        id: `shopify-${p.id}`,
        source: "shopify",
        title: p.title,
        handle: p.handle,
        vendor: p.vendor || "Central Pet Inc.",
        productType: p.product_type || "",
        category: inferCategory(p),
        tags: Array.isArray(p.tags) ? p.tags : [],
        price,
        compareAtPrice: compareAt && compareAt > price ? compareAt : null,
        available: variants.some((v) => v.available),
        variantTitle:
          firstAvailable.title && firstAvailable.title !== "Default Title"
            ? firstAvailable.title
            : "",
        sku: firstAvailable.sku || "",
        imageUrl,
        productUrl: `${STORE_ORIGIN}/products/${p.handle}`,
      });
    }

    if (batch.length < 250) break;
    page += 1;
  }
  return products;
}

async function downloadFile(url, dest) {
  const res = await fetch(url, {
    headers: { "User-Agent": "CentralPetFlyerSync/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to download ${url}: ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

async function main() {
  console.log("Fetching live products from Central Pet Shopify store...");
  const products = await fetchAllProducts();
  const outputPath = path.join(DATA_DIR, "shopify-catalog.json");
  fs.writeFileSync(
    outputPath,
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        source: STORE_ORIGIN,
        count: products.length,
        products,
      },
      null,
      2
    )
  );
  console.log(`Saved ${products.length} products to ${outputPath}`);

  const logos = [
    {
      name: "official-parrot-logo.png",
      path: "/cdn/shop/files/Untitled_1200_x_630_px.png?v=1767327172",
    },
    {
      name: "official-multi-pet-logo.png",
      path: "/cdn/shop/files/Copy_of_Funtastic_Final_Central_Pet.png?height=628&pad_color=fff&v=1696649734&width=1200",
    },
  ];

  for (const logo of logos) {
    const dest = path.join(LOGO_DIR, logo.name);
    await downloadFile(`${STORE_ORIGIN}${logo.path}`, dest);
    console.log(`Downloaded ${logo.name}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

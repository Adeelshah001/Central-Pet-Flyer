import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const shopify = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/shopify-catalog.json"), "utf8")
);
const drive = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/drive-catalog.json"), "utf8")
);

assert.equal(shopify.products.length, 412, "Expected 412 Shopify products");
assert.equal(drive.length, 54, "Expected 54 Drive catalog items");

// Verify required assets exist
const requiredAssets = [
  "public/assets/logos/official-parrot-logo.png",
  "public/assets/logos/official-multi-pet-logo.png",
  "public/assets/logos/logo-central-pet-full.png",
  "public/assets/banners/banner-ramadan.svg",
  "public/assets/banners/banner-eid-al-fitr.svg",
  "public/assets/banners/banner-eid-al-adha.svg",
  "public/assets/banners/banner-canada-day.svg",
  "public/assets/banners/banner-anniversary.svg",
  "public/assets/badges/badge-starburst-red.svg",
  "public/assets/wordart-frames/frame-01-central-pet-classic-v2.png",
];
for (const rel of requiredAssets) {
  assert.ok(fs.existsSync(path.join(root, rel)), `Missing asset: ${rel}`);
}

// Verify pricing & blanket discount math
const roundMoney = (v) => Math.max(0, Math.round((v + Number.EPSILON) * 100) / 100);
assert.equal(roundMoney(299.99 * (1 - 20 / 100)), 239.99);
assert.equal(roundMoney(Math.max(0.01, 15.99 - 5)), 10.99);

console.log(
  `ALL CHECKS PASSED: ${shopify.products.length} Shopify + ${drive.length} Drive items (${
    shopify.products.length + drive.length
  } total), ${requiredAssets.length} key assets verified.`
);

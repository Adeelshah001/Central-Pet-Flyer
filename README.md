# Central Pet Inc. — Flyer Maker

[![Central Pet Flyer Maker Login](docs/login-preview.png)](https://central-pet-flyer.vercel.app)

Print-ready retail flyer maker for Central Pet Inc. (Scarborough, ON).

## Features
- **PIN Sign-In**: Username + PIN login backed by server environment variables (zero secrets committed to git).
- **Bilingual UI (English / اردو) + Light/Dark Mode**: Full RTL Urdu interface option while every generated flyer remains **English only**.
- **22 Built-In Event Banners + Custom Word Art**: Major Canadian holidays, Ramadan, Eid al-Fitr, Eid al-Adha, generic Anniversary Sale, Mega/Flash/Clearance sales, plus 6 instant custom word-art styles.
- **Master Catalog (466 Products + Custom Items)**: 412 live Shopify items + 54 in-store Drive poster items + quick custom in-store item form (up to 50 items per flyer).
- **Blanket Discounts**: Apply `% OFF` or `$ OFF` to the entire grid, a specific row, or a specific column, with Undo support.
- **Smart Layouts & Print-Ready PDF**: Automatic layout recommendation (1, 2–6, 7–16, 17–50 items), Portrait / Landscape / 1:1 Square preview, and clean print-ready PDF export.
- **Shared Cloud Save**: Saves completed flyers as JSON on the `flyers-data` branch via GitHub REST API.

## Required Vercel Environment Variables
Add these in **Vercel → Project Settings → Environment Variables** (and in a local `.env.local` file when testing locally):

| Variable | Example / Description |
| --- | --- |
| `FLYER_USERS` | `user1:1111,user2:2222,user3:3333` (comma-separated `username:pin` pairs or JSON object) |
| `SESSION_SECRET` | Any random 32+ character string |
| `GITHUB_TOKEN` | GitHub Fine-Grained Personal Access Token with `Contents: Read and write` permission on `Adeelshah001/Central-Pet-Flyer` |

## Commands
- `npm run dev` — Run locally on `http://localhost:3000`
- `npm run sync:shopify` — Refresh the 412+ live products and logos from `centralpetinc.com`
- `npm run build` — Build for production
- `node scripts/verify-core.mjs` — Verify catalog counts, assets, and pricing math

# Devdas Family Saloon Website

Mobile-first editorial brochure and WhatsApp appointment booking site for **Devdas Family Saloon** (`দেবদাস ফ্যামিলি সেলুন`), Champadanga, West Bengal.

## Stack
- **Next.js (App Router)** with `output: "export"` (fully static build in `out/`)
- **Tailwind CSS v4** with warm editorial design tokens (`#F8F6F2` canvas, `#1C1917` espresso ink, `#B48A5A` champagne gold)
- **Framer Motion** for scroll reveals, shared-layout tab transitions, and route transitions (respecting `prefers-reduced-motion`)
- **Lucide React** for icons
- **Unsplash** photography via a custom CDN image loader (`src/lib/unsplash-loader.ts`)

## Editing Salon Info & Prices
All business details, opening hours, services, INR prices, and links live in a single file:

- `src/data/salon.ts`

Update placeholder hours, prices, tagline, or add an Instagram URL there and rebuild.

## Scripts
```bash
npm install
npm run dev     # local dev server
npm run lint    # ESLint
npm run build   # static export into out/
```

# ShopSense AI

AI-powered shopping platform built with Next.js 14 (App Router), TypeScript and Tailwind CSS.

## Setup
```bash
npm install
cp .env.example .env.local   # optional: add ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
npm run typecheck
npm run build && npm start
```

## Features
- **Smart search**: natural-language queries ("headphones under 200"), synonyms, weighted scoring (`lib/ai.ts`)
- **Recommendations**: based on viewed, saved and carted items plus profile interests
- **Price analysis**: 12-week history, average, low/high, trend and a buy/wait verdict
- **Compare**: up to 3 products with a best-value verdict
- **AI assistant**: `/api/chat` uses Claude when `ANTHROPIC_API_KEY` is set, otherwise a built-in local engine
- **Cart, wishlist, profile, orders**: persisted in `localStorage`; promo code `SENSE10`

## Structure
```
app/         routes: home, shop, categories, product/[id], wishlist, cart, profile, assistant, compare, api/chat
components/  Navbar, ProductCard, ProductView, HeroSearch, PersonalizedPicks, CompareBar, Icon
lib/         products.ts (catalog), ai.ts (search, recommendations, pricing), store.tsx (client state)
```

## Security
Security headers in `next.config.mjs`; the API key stays server-side; chat input is validated, truncated and rate limited; React escapes all output.

## Going to production
1. Replace `lib/products.ts` with a database (Postgres + Prisma) and move cart, wishlist and orders server-side.
2. Add authentication (Auth.js) and real checkout (Stripe).
3. Swap the in-memory rate limiter for Redis/Upstash and add a CSP with nonces.
4. Replace emoji visuals with product images via `next/image`.
5. Deploy to Vercel or any Node host.

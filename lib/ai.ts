import { PRODUCTS, CATEGORIES, Product, byId, discountPct, money } from "./products";

/* ---------- Smart search: natural-language intent + weighted scoring ---------- */
const STOP = new Set(["the", "for", "and", "with", "best", "good", "want", "need", "something", "show", "find", "looking", "under", "below", "over", "above", "cheap", "budget", "premium", "some", "that", "this", "please", "can", "you", "get", "buy", "gift"]);
const SYN: Record<string, string[]> = {
  headphone: ["audio", "buds"], headphones: ["audio", "buds"], earbuds: ["buds", "audio"], sound: ["audio", "speaker"], music: ["audio"],
  watch: ["smartwatch", "wearables"], runner: ["running", "fitness", "tracker"], running: ["fitness", "tracker"], gym: ["fitness", "workout"],
  laptop: ["ultrabook", "computing"], computer: ["laptop", "computing"], photo: ["photography", "camera"], video: ["camera", "gimbal"],
  game: ["gaming"], gamer: ["gaming"], games: ["gaming"], home: ["smart home"], light: ["lighting", "bulb"], lights: ["lighting", "bulb"],
  school: ["student"], study: ["student"], vlog: ["gimbal", "camera"], sleep: ["sleep", "bedroom"],
};

export interface Intent { tokens: string[]; maxPrice?: number; minPrice?: number; cheap: boolean; premium: boolean }

export function parseQuery(q: string): Intent {
  const l = q.toLowerCase();
  const max = l.match(/(?:under|below|less than|up to|max|<)\s*\$?\s*(\d+)/);
  const min = l.match(/(?:over|above|more than|min|>)\s*\$?\s*(\d+)/);
  const tokens = l.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t) && !/^\d+$/.test(t));
  return {
    tokens,
    maxPrice: max ? +max[1] : undefined,
    minPrice: min ? +min[1] : undefined,
    cheap: /cheap|budget|affordable/.test(l),
    premium: /premium|flagship|top of the line/.test(l),
  };
}

export function smartSearch(q: string, list: Product[] = PRODUCTS) {
  const intent = parseQuery(q);
  let pool = list.filter((x) => (intent.maxPrice ? x.price <= intent.maxPrice : true) && (intent.minPrice ? x.price >= intent.minPrice : true));
  if (!intent.tokens.length) return { intent, results: [...pool].sort((a, b) => b.rating - a.rating) };
  const scored = pool
    .map((x) => {
      const f = { name: x.name.toLowerCase(), tags: x.tags.join(" "), cat: x.category.toLowerCase(), brand: x.brand.toLowerCase(), desc: x.description.toLowerCase() };
      let s = 0;
      for (const t of intent.tokens) {
        const forms = [t, t.replace(/s$/, ""), ...(SYN[t] ?? [])];
        const hit = (field: string) => forms.some((w) => field.includes(w));
        s += (hit(f.name) ? 5 : 0) + (hit(f.tags) ? 3 : 0) + (hit(f.cat) ? 3 : 0) + (hit(f.brand) ? 2 : 0) + (hit(f.desc) ? 1 : 0);
      }
      s += x.rating / 5 - (intent.cheap ? x.price / 2000 : 0) + (intent.premium ? x.price / 2000 : 0);
      return { x, s };
    })
    .filter((r) => r.s >= 1.5)
    .sort((a, b) => b.s - a.s);
  return { intent, results: scored.map((r) => r.x) };
}

/* ---------- Price analysis ---------- */
export function priceInsight(x: Product) {
  const h = x.history;
  const avg = Math.round(h.reduce((a, b) => a + b, 0) / h.length);
  const min = Math.min(...h), max = Math.max(...h);
  const vsAvg = (avg - x.price) / avg;
  const recent = h.slice(-3).reduce((a, b) => a + b, 0) / 3;
  const earlier = h.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
  const trend: "falling" | "rising" | "steady" = recent < earlier * 0.97 ? "falling" : recent > earlier * 1.03 ? "rising" : "steady";
  let verdict = "Fair price", tone: "good" | "warn" | "neutral" = "neutral";
  if (x.price <= min) { verdict = "Lowest in 12 weeks"; tone = "good"; }
  else if (vsAvg > 0.05) { verdict = "Good deal"; tone = "good"; }
  else if (vsAvg < -0.05) { verdict = "Above average"; tone = "warn"; }
  return { avg, min, max, vsAvg, trend, verdict, tone };
}

export function aiSummary(x: Product) {
  const i = priceInsight(x);
  const pop = x.reviews > 2000 ? "very widely reviewed" : x.reviews > 800 ? "well reviewed" : "newer to market";
  const advice = i.tone === "good" ? "Now is a good time to buy." : i.tone === "warn" ? "Prices have been lower recently, so waiting could save money." : "The price is in line with recent weeks.";
  return `${x.name} scores ${x.rating}/5 across ${x.reviews.toLocaleString()} reviews and is ${pop}. It sits at ${money(x.price)} against a 12-week average of ${money(i.avg)}. ${advice}`;
}

export function bestValue(list: Product[]) {
  return [...list].sort((a, b) => (b.rating * 100) / Math.pow(b.price, 0.6) - (a.rating * 100) / Math.pow(a.price, 0.6))[0];
}

/* ---------- Recommendations ---------- */
export function recommend(ids: string[], interests: string[], limit = 4, exclude: string[] = []) {
  const seen = ids.map(byId).filter(Boolean) as Product[];
  const cats = new Set<string>([...seen.map((x) => x.category), ...interests]);
  const tags = new Set(seen.flatMap((x) => x.tags));
  return PRODUCTS.filter((x) => !exclude.includes(x.id) && !ids.includes(x.id))
    .map((x) => ({
      x,
      s: x.rating * 2 + (cats.has(x.category) ? 3 : 0) + x.tags.filter((t) => tags.has(t)).length * 1.5 + discountPct(x) / 20,
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((r) => r.x);
}

export const similarTo = (x: Product, n = 4) => recommend([x.id], [], n, [x.id]).sort((a) => (a.category === x.category ? -1 : 1));

/* ---------- Assistant (local fallback + prompt helpers) ---------- */
export function localAssistant(msg: string): { text: string; ids: string[] } {
  const l = msg.toLowerCase();
  if (/\b(compare|versus|vs|difference)\b/.test(l)) {
    const r = smartSearch(l.replace(/\b(compare|versus|vs|difference|between|and)\b/g, " ")).results.slice(0, 3);
    if (r.length >= 2) return { text: `These are the closest matches. On rating and price together, ${bestValue(r).name} is the best value. Tap Compare on any card to see them side by side.`, ids: r.map((x) => x.id) };
  }
  if (/\b(deal|deals|sale|discount|cheapest|save)\b/.test(l)) {
    const d = [...PRODUCTS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 3);
    return { text: `The biggest markdowns right now are on ${d.map((x) => `${x.name} (${discountPct(x)}% off)`).join(", ")}.`, ids: d.map((x) => x.id) };
  }
  const { results, intent } = smartSearch(msg);
  if (!results.length) return { text: "I couldn't find a close match. Try a product type, a category, or a budget like “under $150”.", ids: [] };
  const top = results.slice(0, 3);
  const i = priceInsight(top[0]);
  return {
    text: `I found ${results.length} match${results.length > 1 ? "es" : ""}${intent.maxPrice ? ` under ${money(intent.maxPrice)}` : ""}. My top pick is ${top[0].name}: ${i.verdict.toLowerCase()} at ${money(top[0].price)}, rated ${top[0].rating}/5.`,
    ids: top.map((x) => x.id),
  };
}

export const catalogForPrompt = () =>
  PRODUCTS.map((x) => `${x.id} | ${x.name} | ${x.category} | ${money(x.price)}${x.oldPrice ? ` (was ${money(x.oldPrice)})` : ""} | ${x.rating}/5 | ${x.tags.join(", ")}`).join("\n");

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

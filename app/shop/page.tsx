"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS, discountPct, money } from "@/lib/products";
import { smartSearch } from "@/lib/ai";

const SORTS = [["relevance", "Best match"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["rating", "Top rated"], ["discount", "Biggest discount"]];

function Shop() {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cat, setCat] = useState(sp.get("category") ?? "All");
  const [max, setMax] = useState(1500);
  const [rating, setRating] = useState(0);
  const [stock, setStock] = useState(false);
  const [deals, setDeals] = useState(false);
  const [sort, setSort] = useState("relevance");
  const [open, setOpen] = useState(false);

  useEffect(() => { setQ(sp.get("q") ?? ""); setCat(sp.get("category") ?? "All"); }, [sp]);

  const { results, intent } = useMemo(() => {
    const s = q.trim() ? smartSearch(q) : { results: PRODUCTS, intent: null };
    let r = s.results.filter((p) => (cat === "All" || p.category === cat) && p.price <= max && p.rating >= rating && (!stock || p.stock > 0) && (!deals || p.oldPrice));
    if (sort === "price-asc") r = [...r].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") r = [...r].sort((a, b) => b.price - a.price);
    if (sort === "rating") r = [...r].sort((a, b) => b.rating - a.rating);
    if (sort === "discount") r = [...r].sort((a, b) => discountPct(b) - discountPct(a));
    return { results: r, intent: s.intent };
  }, [q, cat, max, rating, stock, deals, sort]);

  const reset = () => { setQ(""); setCat("All"); setMax(1500); setRating(0); setStock(false); setDeals(false); setSort("relevance"); };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white">Shop</h1>
      <div className="mt-4 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="Search, e.g. “wireless earbuds under 150”" aria-label="Search products" maxLength={120} />
        <button className="btn-ghost lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>Filters</button>
      </div>
      {intent && (intent.maxPrice || intent.minPrice) && (
        <p className="mt-2 text-xs text-signal">Understood budget: {intent.minPrice ? `over ${money(intent.minPrice)} ` : ""}{intent.maxPrice ? `under ${money(intent.maxPrice)}` : ""}</p>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className={`${open ? "block" : "hidden"} panel h-fit space-y-5 p-4 lg:block`}>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-white">Category</h2>
            <div className="flex flex-wrap gap-2">
              {["All", ...CATEGORIES.map((c) => c.name)].map((c) => <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "chip-on" : ""}`} aria-pressed={cat === c}>{c}</button>)}
            </div>
          </div>
          <div>
            <label htmlFor="max" className="mb-2 block text-sm font-semibold text-white">Max price: {money(max)}</label>
            <input id="max" type="range" min={20} max={1500} step={10} value={max} onChange={(e) => setMax(+e.target.value)} className="w-full accent-signal" />
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-white">Minimum rating</h2>
            <div className="flex gap-2">{[0, 4, 4.5].map((r) => <button key={r} onClick={() => setRating(r)} className={`chip ${rating === r ? "chip-on" : ""}`}>{r === 0 ? "Any" : `${r}+ ★`}</button>)}</div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} className="accent-signal" />In stock only</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={deals} onChange={(e) => setDeals(e.target.checked)} className="accent-signal" />On sale only</label>
          <button onClick={reset} className="btn-ghost w-full">Reset filters</button>
        </aside>
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-400" aria-live="polite">{results.length} product{results.length !== 1 && "s"}</p>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto" aria-label="Sort products">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          {results.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{results.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="panel p-10 text-center"><p className="text-white">No products match these filters.</p><button onClick={reset} className="btn-primary mt-4">Clear filters</button></div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return <Suspense fallback={<div className="p-10 text-center text-slate-400">Loading…</div>}><Shop /></Suspense>;
}

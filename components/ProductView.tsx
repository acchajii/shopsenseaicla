"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Product, discountPct, money } from "@/lib/products";
import { aiSummary, priceInsight, similarTo } from "@/lib/ai";
import { useStore } from "@/lib/store";
import ProductCard, { Stars, Visual } from "./ProductCard";
import Icon from "./Icon";

function Sparkline({ data }: { data: number[] }) {
  const min = Math.min(...data), max = Math.max(...data), w = 280, h = 64;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - 6 - ((v - min) / (max - min || 1)) * (h - 12)}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" role="img" aria-label="Price over the last 12 weeks">
      <polyline points={pts.join(" ")} fill="none" stroke="#5eead4" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1].split(",")[0]} cy={pts[pts.length - 1].split(",")[1]} r="4" fill="#5eead4" />
    </svg>
  );
}

export default function ProductView({ product: p }: { product: Product }) {
  const { addToCart, toggleWish, toggleCompare, wishlist, compare, view } = useStore();
  const [qty, setQty] = useState(1);
  useEffect(() => view(p.id), [p.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const ins = priceInsight(p), off = discountPct(p), liked = wishlist.includes(p.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-white">Shop</Link> / <Link href={`/shop?category=${encodeURIComponent(p.category)}`} className="hover:text-white">{p.category}</Link> / <span className="text-slate-300">{p.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-2">
        <Visual p={p} big className="aspect-square rounded-3xl lg:aspect-[4/3]" />
        <div className="space-y-5">
          <div>
            <p className="text-sm text-slate-500">{p.brand}</p>
            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">{p.name}</h1>
            <div className="mt-2"><Stars r={p.rating} n={p.reviews} /></div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-white">{money(p.price)}</span>
            {p.oldPrice && <span className="text-lg text-slate-500 line-through">{money(p.oldPrice)}</span>}
            {off > 0 && <span className="rounded-md bg-amber-400 px-2 py-0.5 text-xs font-bold text-ink-950">Save {off}%</span>}
          </div>
          <p className="text-slate-300">{p.description}</p>
          <ul className="grid grid-cols-2 gap-2 text-sm text-slate-300">
            {p.features.map((f) => <li key={f} className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-signal" />{f}</li>)}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-ink-700 bg-ink-800">
              <button className="px-3 py-2.5" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
              <span className="w-8 text-center text-sm text-white" aria-live="polite">{qty}</span>
              <button className="px-3 py-2.5" onClick={() => setQty(Math.min(10, qty + 1))} aria-label="Increase quantity">+</button>
            </div>
            <button className="btn-primary flex-1 sm:flex-none sm:px-8" onClick={() => addToCart(p.id, qty)} disabled={p.stock === 0}>Add to cart</button>
            <button className={`btn-ghost ${liked ? "text-rose-400" : ""}`} onClick={() => toggleWish(p.id)} aria-pressed={liked} aria-label="Toggle wishlist"><Icon name="heart" fill={liked} /></button>
            <button className={`btn-ghost ${compare.includes(p.id) ? "text-signal" : ""}`} onClick={() => toggleCompare(p.id)} aria-pressed={compare.includes(p.id)} aria-label="Toggle compare"><Icon name="compare" /></button>
          </div>
          <p className={`text-xs ${p.stock < 10 ? "text-amber-400" : "text-slate-500"}`}>{p.stock < 10 ? `Only ${p.stock} left in stock` : "In stock · Free shipping over $100"}</p>

          <div className="panel space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display font-semibold text-white"><Icon name="spark" className="h-4 w-4 text-signal" />Price analysis</h2>
              <span className={`text-sm font-medium ${ins.tone === "good" ? "text-signal" : ins.tone === "warn" ? "text-amber-400" : "text-slate-300"}`}>{ins.verdict}</span>
            </div>
            <Sparkline data={p.history} />
            <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-400">
              <div><div className="text-sm text-white">{money(ins.min)}</div>12-wk low</div>
              <div><div className="text-sm text-white">{money(ins.avg)}</div>Average</div>
              <div><div className="text-sm text-white">{money(ins.max)}</div>12-wk high</div>
            </div>
            <p className="border-t border-ink-700 pt-3 text-sm text-slate-300">{aiSummary(p)} Trend: {ins.trend}.</p>
          </div>
        </div>
      </div>
      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl font-bold text-white">You may also like</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{similarTo(p).map((x) => <ProductCard key={x.id} p={x} />)}</div>
      </section>
    </div>
  );
}

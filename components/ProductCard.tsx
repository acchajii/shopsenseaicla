"use client";
import Link from "next/link";
import { Product, discountPct, money } from "@/lib/products";
import { priceInsight } from "@/lib/ai";
import { useStore } from "@/lib/store";
import Icon from "./Icon";

export function Visual({ p, className = "", big = false }: { p: Product; className?: string; big?: boolean }) {
  return (
    <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: `linear-gradient(140deg,hsl(${p.hue} 55% 26%),hsl(${p.hue + 40} 60% 11%))` }}>
      <span className={`${big ? "text-9xl" : "text-6xl"} animate-float drop-shadow-2xl`} role="img" aria-label={p.name}>{p.emoji}</span>
    </div>
  );
}

export const Stars = ({ r, n }: { r: number; n?: number }) => (
  <span className="text-xs text-slate-400"><span className="text-amber-400">★</span> {r.toFixed(1)}{n ? ` (${n.toLocaleString()})` : ""}</span>
);

export default function ProductCard({ p }: { p: Product }) {
  const { wishlist, compare, toggleWish, toggleCompare, addToCart } = useStore();
  const liked = wishlist.includes(p.id), cmp = compare.includes(p.id);
  const off = discountPct(p), ins = priceInsight(p);
  return (
    <article className="panel flex flex-col overflow-hidden transition hover:border-signal/40">
      <div className="relative">
        <Link href={`/product/${p.id}`} aria-label={p.name}><Visual p={p} className="aspect-[4/3]" /></Link>
        {off > 0 && <span className="absolute left-3 top-3 rounded-md bg-amber-400 px-2 py-0.5 text-xs font-bold text-ink-950">{off}% off</span>}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button onClick={() => toggleWish(p.id)} aria-pressed={liked} aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} className={`grid h-9 w-9 place-items-center rounded-full bg-ink-950/70 backdrop-blur transition hover:scale-110 ${liked ? "text-rose-400" : "text-white"}`}><Icon name="heart" className="h-4 w-4" fill={liked} /></button>
          <button onClick={() => toggleCompare(p.id)} aria-pressed={cmp} aria-label="Toggle compare" className={`grid h-9 w-9 place-items-center rounded-full bg-ink-950/70 backdrop-blur transition hover:scale-110 ${cmp ? "text-signal" : "text-white"}`}><Icon name="compare" className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-xs text-slate-500">{p.brand} · {p.category}</div>
        <Link href={`/product/${p.id}`} className="font-display font-semibold leading-snug text-white hover:text-signal">{p.name}</Link>
        <Stars r={p.rating} n={p.reviews} />
        <div className={`text-xs ${ins.tone === "good" ? "text-signal" : ins.tone === "warn" ? "text-amber-400" : "text-slate-500"}`}>{ins.verdict}</div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div><span className="font-display text-xl font-bold text-white">{money(p.price)}</span>{p.oldPrice && <span className="ml-2 text-sm text-slate-500 line-through">{money(p.oldPrice)}</span>}</div>
          <button onClick={() => addToCart(p.id)} className="btn-primary px-3 py-2" aria-label={`Add ${p.name} to cart`}><Icon name="bag" className="h-4 w-4" />Add</button>
        </div>
      </div>
    </article>
  );
}

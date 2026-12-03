import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, PRODUCTS } from "@/lib/products";

export const metadata: Metadata = { title: "Categories" };

export default function Categories() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white">Categories</h1>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => {
          const items = PRODUCTS.filter((p) => p.category === c.name);
          const from = Math.min(...items.map((p) => p.price));
          return (
            <Link key={c.name} href={`/shop?category=${encodeURIComponent(c.name)}`} className="panel group overflow-hidden transition hover:border-signal/50">
              <div className="grid h-36 place-items-center text-6xl" style={{ background: `linear-gradient(140deg,hsl(${c.hue} 55% 26%),hsl(${c.hue + 40} 60% 11%))` }}>{c.emoji}</div>
              <div className="p-5">
                <h2 className="font-display text-xl font-semibold text-white group-hover:text-signal">{c.name}</h2>
                <p className="mt-1 text-sm text-slate-400">{c.blurb}</p>
                <p className="mt-3 text-xs text-slate-500">{items.length} products · from ${from}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

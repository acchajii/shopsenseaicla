"use client";
import Link from "next/link";
import { Visual } from "@/components/ProductCard";
import { bestValue, priceInsight } from "@/lib/ai";
import { byId, money, Product } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function Compare() {
  const { compare, toggleCompare, addToCart } = useStore();
  const items = compare.map(byId).filter(Boolean) as Product[];
  if (items.length < 2)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Compare products</h1>
        <p className="mb-6 mt-2 text-slate-400">Pick at least two products using the compare icon on any card.</p>
        <Link href="/shop" className="btn-primary">Choose products</Link>
      </div>
    );
  const best = bestValue(items);
  const rows: [string, (p: Product) => string][] = [
    ["Price", (p) => money(p.price)], ["Rating", (p) => `${p.rating} / 5 (${p.reviews.toLocaleString()})`], ["Brand", (p) => p.brand],
    ["Category", (p) => p.category], ["Price verdict", (p) => priceInsight(p).verdict], ["12-week average", (p) => money(priceInsight(p).avg)],
    ["Stock", (p) => (p.stock < 10 ? `${p.stock} left` : "In stock")], ["Highlights", (p) => p.features.join(", ")],
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white">Compare</h1>
      <p className="mt-2 text-sm text-slate-400">AI verdict: <span className="text-signal">{best.name}</span> offers the best balance of rating and price.</p>
      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr>
              <th className="w-36 p-4" />
              {items.map((p) => (
                <th key={p.id} className="p-4 text-left align-top">
                  <Visual p={p} className="mb-3 aspect-[3/2] rounded-xl" />
                  <Link href={`/product/${p.id}`} className="font-display font-semibold text-white hover:text-signal">{p.name}</Link>
                  {p.id === best.id && <div className="mt-1 text-xs text-signal">Best value</div>}
                  <div className="mt-2 flex gap-2"><button className="btn-primary px-3 py-1.5" onClick={() => addToCart(p.id)}>Add</button><button className="btn-ghost px-3 py-1.5" onClick={() => toggleCompare(p.id)}>Remove</button></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn]) => (
              <tr key={label} className="border-t border-ink-700">
                <th scope="row" className="p-4 text-left font-medium text-slate-400">{label}</th>
                {items.map((p) => <td key={p.id} className="p-4 text-slate-200">{fn(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

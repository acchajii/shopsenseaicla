"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { smartSearch } from "@/lib/ai";
import { money } from "@/lib/products";
import Icon from "./Icon";

const EXAMPLES = ["noise cancelling headphones under $200", "something for a runner", "travel camera", "cheap gaming mouse"];

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { results, intent } = useMemo(() => (q.trim().length > 1 ? smartSearch(q) : { results: [], intent: null }), [q]);
  const go = (e: FormEvent) => { e.preventDefault(); if (q.trim()) router.push(`/shop?q=${encodeURIComponent(q.trim())}`); };

  return (
    <div className="panel p-3 sm:p-4">
      <form onSubmit={go} className="flex gap-2" role="search">
        <div className="relative flex-1">
          <Icon name="search" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-signal" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input py-3.5 pl-12 text-base" placeholder="Describe what you need…" aria-label="Describe what you need" maxLength={120} />
        </div>
        <button className="btn-primary px-5">Search</button>
      </form>
      {results.length > 0 ? (
        <div className="mt-3 space-y-1">
          {intent?.maxPrice && <p className="px-2 pb-1 text-xs text-signal">Budget detected: up to {money(intent.maxPrice)}</p>}
          {results.slice(0, 4).map((r) => (
            <Link key={r.id} href={`/product/${r.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink-800">
              <span className="text-2xl">{r.emoji}</span>
              <span className="flex-1 text-sm text-white">{r.name}</span>
              <span className="text-sm text-slate-400">{money(r.price)}</span>
            </Link>
          ))}
        </div>
      ) : q.trim().length > 1 ? (
        <p className="mt-3 px-2 text-sm text-slate-400">No match yet. Try a product type or a budget.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((e) => <button key={e} onClick={() => setQ(e)} className="chip">{e}</button>)}
        </div>
      )}
    </div>
  );
}

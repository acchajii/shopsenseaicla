import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import PersonalizedPicks from "@/components/PersonalizedPicks";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS, discountPct } from "@/lib/products";

export default function Home() {
  const deals = [...PRODUCTS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 4);
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-6xl">Tell us what you need. We’ll find it, and tell you if the price is right.</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-400">Search in plain language, compare products side by side, and see 12 weeks of price history before you buy.</p>
          <div className="mt-6 flex gap-3">
            <Link href="/shop" className="btn-primary">Shop all products</Link>
            <Link href="/assistant" className="btn-ghost">Ask the assistant</Link>
          </div>
        </div>
        <HeroSearch />
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link key={c.name} href={`/shop?category=${encodeURIComponent(c.name)}`} className="panel p-4 text-center transition hover:border-signal/50">
              <div className="text-3xl">{c.emoji}</div>
              <div className="mt-2 text-sm font-medium text-white">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      <PersonalizedPicks />

      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold text-white">Biggest price drops</h2>
          <Link href="/shop" className="text-sm text-signal hover:underline">See all</Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{deals.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    </>
  );
}

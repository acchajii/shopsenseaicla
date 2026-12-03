"use client";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { byId, Product } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function Wishlist() {
  const { wishlist, addToCart, toggleWish } = useStore();
  const items = wishlist.map(byId).filter(Boolean) as Product[];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-white">Wishlist</h1>
        {items.length > 0 && <button className="btn-ghost" onClick={() => { items.forEach((p) => addToCart(p.id)); items.forEach((p) => toggleWish(p.id)); }}>Move all to cart</button>}
      </div>
      {items.length ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="panel mt-6 p-10 text-center"><p className="text-white">Nothing saved yet.</p><p className="mt-1 text-sm text-slate-400">Tap the heart on any product to save it here.</p><Link href="/shop" className="btn-primary mt-5">Browse products</Link></div>
      )}
    </div>
  );
}

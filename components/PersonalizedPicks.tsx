"use client";
import { useMemo } from "react";
import { recommend } from "@/lib/ai";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";

export default function PersonalizedPicks() {
  const { ready, wishlist, cart, recent, user } = useStore();
  const ids = [...recent, ...wishlist, ...cart.map((c) => c.id)];
  const personal = ready && (ids.length > 0 || user.interests.length > 0);
  const picks = useMemo(() => recommend(ids, user.interests, 4), [ids.join(","), user.interests.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h2 className="font-display text-2xl font-bold text-white">{personal ? "Picked for you" : "Top rated right now"}</h2>
      <p className="mb-6 mt-1 text-sm text-slate-400">{personal ? "Based on what you viewed, saved and added to your cart." : "Browse or save items and this row will adapt to your taste."}</p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}

"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { CATEGORIES, byId, money, Product } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function Profile() {
  const { ready, user, updateUser, orders, recent, wishlist, cart, notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  useEffect(() => { setName(user.name); setEmail(user.email); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return notify("Enter a valid email address");
    updateUser({ name: name.trim().slice(0, 60), email: email.trim().slice(0, 100) });
    notify("Profile saved");
  };
  const toggleInterest = (c: string) => updateUser({ interests: user.interests.includes(c) ? user.interests.filter((i) => i !== c) : [...user.interests, c] });

  const signals = [...recent, ...wishlist, ...cart.map((c) => c.id)].map(byId).filter(Boolean) as Product[];
  const counts = signals.reduce<Record<string, number>>((a, p) => { a[p.category] = (a[p.category] ?? 0) + 1; return a; }, {});
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const recentItems = recent.map(byId).filter(Boolean) as Product[];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white">{user.name ? `Hi, ${user.name}` : "Your profile"}</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={save} className="panel space-y-4 p-5">
          <h2 className="font-display text-lg font-semibold text-white">Account</h2>
          <div><label htmlFor="n" className="mb-1 block text-sm text-slate-400">Name</label><input id="n" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></div>
          <div><label htmlFor="e" className="mb-1 block text-sm text-slate-400">Email</label><input id="e" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={100} /></div>
          <button className="btn-primary">Save profile</button>
        </form>
        <div className="panel space-y-4 p-5">
          <h2 className="font-display text-lg font-semibold text-white">Interests</h2>
          <p className="text-sm text-slate-400">Choose what you shop for. Recommendations use these.</p>
          <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <button key={c.name} onClick={() => toggleInterest(c.name)} aria-pressed={user.interests.includes(c.name)} className={`chip ${user.interests.includes(c.name) ? "chip-on" : ""}`}>{c.emoji} {c.name}</button>)}</div>
          <div className="border-t border-ink-700 pt-4">
            <h3 className="text-sm font-semibold text-white">Your taste so far</h3>
            <p className="mt-1 text-sm text-slate-400">{top.length ? `You lean towards ${top.map(([c]) => c).join(", ")}, based on ${signals.length} items you viewed or saved.` : "Browse a few products and your taste profile will appear here."}</p>
          </div>
        </div>
      </div>
      <section className="panel p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-white">Orders</h2>
        {orders.length ? (
          <ul className="divide-y divide-ink-700">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div><div className="font-medium text-white">{o.id}</div><div className="text-slate-500">{new Date(o.date).toLocaleDateString()} · {o.items.reduce((a, i) => a + i.qty, 0)} items</div></div>
                <div className="text-white">{money(o.total)}</div>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-slate-400">No orders yet. <Link href="/shop" className="text-signal hover:underline">Start shopping</Link></p>}
      </section>
      {recentItems.length > 0 && (
        <section className="panel p-5">
          <h2 className="mb-3 font-display text-lg font-semibold text-white">Recently viewed</h2>
          <div className="flex flex-wrap gap-2">{recentItems.map((p) => <Link key={p.id} href={`/product/${p.id}`} className="chip">{p.emoji} {p.name}</Link>)}</div>
        </section>
      )}
    </div>
  );
}

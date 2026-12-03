"use client";
import Link from "next/link";
import { useState } from "react";
import ProductCard, { Visual } from "@/components/ProductCard";
import Icon from "@/components/Icon";
import { recommend } from "@/lib/ai";
import { byId, money } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function Cart() {
  const { cart, subtotal, setQty, removeFromCart, placeOrder, notify } = useStore();
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const discount = promo ? subtotal * 0.1 : 0;
  const shipping = subtotal - discount >= 100 || subtotal === 0 ? 0 : 9.99;
  const tax = (subtotal - discount) * 0.08;
  const total = subtotal - discount + shipping + tax;

  if (done) return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-signal text-ink-950"><Icon name="check" className="h-7 w-7" /></div>
      <h1 className="mt-5 font-display text-3xl font-bold text-white">Order placed</h1>
      <p className="mt-2 text-slate-400">Your order {done} is confirmed. This is a demo, so no payment was taken.</p>
      <Link href="/profile" className="btn-primary mt-6">View orders</Link>
    </div>
  );

  const applyPromo = () => {
    if (code.trim().toUpperCase() === "SENSE10") { setPromo(true); notify("10% discount applied"); }
    else notify("That code isn’t valid");
  };
  const upsell = recommend(cart.map((c) => c.id), [], 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white">Cart</h1>
      {!cart.length ? (
        <div className="panel mt-6 p-10 text-center"><p className="text-white">Your cart is empty.</p><Link href="/shop" className="btn-primary mt-5">Start shopping</Link></div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <ul className="space-y-3">
              {cart.map((c) => {
                const p = byId(c.id);
                if (!p) return null;
                return (
                  <li key={c.id} className="panel flex gap-4 p-3">
                    <Link href={`/product/${p.id}`} className="w-24 shrink-0"><Visual p={p} className="aspect-square rounded-xl" /></Link>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex justify-between gap-2">
                        <Link href={`/product/${p.id}`} className="font-display font-semibold text-white hover:text-signal">{p.name}</Link>
                        <button onClick={() => removeFromCart(p.id)} aria-label={`Remove ${p.name}`} className="text-slate-500 hover:text-rose-400"><Icon name="trash" className="h-4 w-4" /></button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-ink-700 bg-ink-800 text-sm">
                          <button className="px-3 py-1.5" onClick={() => setQty(p.id, c.qty - 1)} aria-label="Decrease quantity">−</button>
                          <span className="w-6 text-center text-white">{c.qty}</span>
                          <button className="px-3 py-1.5" onClick={() => setQty(p.id, c.qty + 1)} aria-label="Increase quantity">+</button>
                        </div>
                        <span className="font-display font-bold text-white">{money(p.price * c.qty)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <aside className="panel h-fit space-y-3 p-5 text-sm">
              <h2 className="font-display text-lg font-semibold text-white">Order summary</h2>
              <div className="flex gap-2">
                <input className="input" placeholder="Promo code (try SENSE10)" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Promo code" maxLength={20} />
                <button className="btn-ghost" onClick={applyPromo}>Apply</button>
              </div>
              {[["Subtotal", money(subtotal)], ...(promo ? [["Discount (10%)", `−${money(discount)}`]] : []), ["Shipping", shipping ? money(shipping) : "Free"], ["Tax (8%)", money(tax)]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-slate-400"><span>{k}</span><span className="text-slate-200">{v}</span></div>
              ))}
              <div className="flex justify-between border-t border-ink-700 pt-3 text-base font-bold text-white"><span>Total</span><span>{money(total)}</span></div>
              <button className="btn-primary w-full" onClick={() => setDone(placeOrder(total))}>Place order</button>
            </aside>
          </div>
          <section className="mt-14">
            <h2 className="mb-5 font-display text-xl font-bold text-white">Goes well with your cart</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{upsell.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </section>
        </>
      )}
    </div>
  );
}

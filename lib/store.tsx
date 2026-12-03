"use client";
import { createContext, ReactNode, useContext, useEffect, useRef, useState } from "react";
import { byId } from "./products";

export interface Order { id: string; date: string; total: number; items: { id: string; qty: number }[] }
interface User { name: string; email: string; interests: string[] }
interface Persist { cart: { id: string; qty: number }[]; wishlist: string[]; compare: string[]; recent: string[]; orders: Order[]; user: User }

const EMPTY: Persist = { cart: [], wishlist: [], compare: [], recent: [], orders: [], user: { name: "", email: "", interests: [] } };
const KEY = "shopsense:v1";

interface Ctx extends Persist {
  ready: boolean; cartCount: number; subtotal: number;
  addToCart: (id: string, qty?: number) => void; setQty: (id: string, qty: number) => void; removeFromCart: (id: string) => void;
  toggleWish: (id: string) => void; toggleCompare: (id: string) => void; view: (id: string) => void;
  updateUser: (u: Partial<User>) => void; placeOrder: (total: number) => string; notify: (m: string) => void;
}
const C = createContext<Ctx | null>(null);
export const useStore = () => {
  const c = useContext(C);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Persist>(EMPTY);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  }, [s, ready]);

  const notify = (m: string) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  };
  const name = (id: string) => byId(id)?.name ?? "Item";

  const value: Ctx = {
    ...s, ready,
    cartCount: s.cart.reduce((a, c) => a + c.qty, 0),
    subtotal: s.cart.reduce((a, c) => a + (byId(c.id)?.price ?? 0) * c.qty, 0),
    addToCart: (id, qty = 1) => {
      setS((p) => ({ ...p, cart: p.cart.some((c) => c.id === id) ? p.cart.map((c) => (c.id === id ? { ...c, qty: Math.min(10, c.qty + qty) } : c)) : [...p.cart, { id, qty }] }));
      notify(`${name(id)} added to cart`);
    },
    setQty: (id, qty) => setS((p) => ({ ...p, cart: qty < 1 ? p.cart.filter((c) => c.id !== id) : p.cart.map((c) => (c.id === id ? { ...c, qty: Math.min(10, qty) } : c)) })),
    removeFromCart: (id) => setS((p) => ({ ...p, cart: p.cart.filter((c) => c.id !== id) })),
    toggleWish: (id) => {
      const on = s.wishlist.includes(id);
      setS((p) => ({ ...p, wishlist: on ? p.wishlist.filter((w) => w !== id) : [...p.wishlist, id] }));
      notify(on ? "Removed from wishlist" : "Saved to wishlist");
    },
    toggleCompare: (id) => {
      if (!s.compare.includes(id) && s.compare.length >= 3) return notify("Compare holds up to 3 products");
      setS((p) => ({ ...p, compare: p.compare.includes(id) ? p.compare.filter((c) => c !== id) : [...p.compare, id] }));
    },
    view: (id) => setS((p) => (p.recent[0] === id ? p : { ...p, recent: [id, ...p.recent.filter((r) => r !== id)].slice(0, 8) })),
    updateUser: (u) => setS((p) => ({ ...p, user: { ...p.user, ...u } })),
    placeOrder: (total) => {
      const id = "SS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      setS((p) => ({ ...p, cart: [], orders: [{ id, date: new Date().toISOString(), total, items: p.cart }, ...p.orders] }));
      return id;
    },
    notify,
  };

  return (
    <C.Provider value={value}>
      {children}
      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 animate-pop rounded-xl border border-signal/40 bg-ink-800 px-4 py-2.5 text-sm text-white shadow-xl">
          {toast}
        </div>
      )}
    </C.Provider>
  );
}

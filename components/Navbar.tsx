"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import Icon from "./Icon";
import { useStore } from "@/lib/store";

const LINKS = [["/", "Home"], ["/shop", "Shop"], ["/categories", "Categories"], ["/assistant", "AI Assistant"]];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const { cartCount, wishlist } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
  };
  const badge = (n: number) => n > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-signal px-1 text-[10px] font-bold text-ink-950">{n}</span>;

  return (
    <header className="sticky top-0 z-50 border-b border-ink-700 bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-signal text-ink-950"><Icon name="spark" className="h-4 w-4" fill /></span>
          ShopSense<span className="text-signal">AI</span>
        </Link>
        <nav className="ml-4 hidden gap-1 md:flex" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={`rounded-lg px-3 py-2 text-sm transition ${path === href ? "bg-ink-800 text-white" : "text-slate-400 hover:text-white"}`}>{label}</Link>
          ))}
        </nav>
        <form onSubmit={submit} className="ml-auto hidden max-w-sm flex-1 lg:block" role="search">
          <div className="relative">
            <Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-9" placeholder="Try “headphones under 200”" aria-label="Search products" maxLength={120} />
          </div>
        </form>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Link href="/wishlist" aria-label="Wishlist" className="relative rounded-lg p-2 text-slate-300 hover:bg-ink-800 hover:text-white"><Icon name="heart" />{badge(wishlist.length)}</Link>
          <Link href="/cart" aria-label="Cart" className="relative rounded-lg p-2 text-slate-300 hover:bg-ink-800 hover:text-white"><Icon name="bag" />{badge(cartCount)}</Link>
          <Link href="/profile" aria-label="Profile" className="rounded-lg p-2 text-slate-300 hover:bg-ink-800 hover:text-white"><Icon name="user" /></Link>
          <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-slate-300 hover:bg-ink-800 md:hidden" aria-label="Toggle menu" aria-expanded={open}><Icon name={open ? "close" : "menu"} /></button>
        </div>
      </div>
      {open && (
        <div className="space-y-3 border-t border-ink-700 p-4 md:hidden">
          <form onSubmit={submit}><input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="Search products" aria-label="Search products" maxLength={120} /></form>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-ink-800">{label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}

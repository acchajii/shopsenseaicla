"use client";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { byId, money, Product } from "@/lib/products";
import { useStore } from "@/lib/store";

interface Msg { role: "user" | "assistant"; content: string; ids?: string[] }
const SUGGESTIONS = ["Best headphones under $200", "What’s on sale right now?", "Gift for someone who runs", "Compare a drone and a gimbal"];

export default function Assistant() {
  const { addToCart } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: "Hi, I’m ShopSense. Tell me what you’re shopping for, your budget, or ask me to compare products." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }) });
      if (!res.ok) throw new Error(String(res.status));
      const d = await res.json();
      setMsgs([...next, { role: "assistant", content: d.reply, ids: d.productIds }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "I couldn’t reach the assistant. Check your connection and try again." }]);
    } finally { setBusy(false); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-3xl flex-col px-4 py-4">
      <div className="flex-1 space-y-4 overflow-y-auto py-2" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
            <div className={`max-w-[88%] space-y-3 rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-signal text-ink-950" : "panel text-slate-200"}`}>
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.ids?.map(byId).filter((p): p is Product => !!p).map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-800 p-2">
                  <span className="text-2xl">{p.emoji}</span>
                  <Link href={`/product/${p.id}`} className="min-w-0 flex-1"><div className="truncate font-medium text-white">{p.name}</div><div className="text-xs text-slate-400">{money(p.price)} · ★ {p.rating}</div></Link>
                  <button className="btn-primary px-3 py-1.5" onClick={() => addToCart(p.id)}>Add</button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {busy && <div className="panel inline-block px-4 py-3 text-sm text-slate-400">Thinking…</div>}
        <div ref={end} />
      </div>
      {msgs.length < 3 && <div className="flex flex-wrap gap-2 pb-3">{SUGGESTIONS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>}
      <form onSubmit={submit} className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} className="input py-3" placeholder="Ask about products, budgets or deals" aria-label="Message" maxLength={500} />
        <button className="btn-primary px-4" disabled={busy || !input.trim()} aria-label="Send"><Icon name="send" className="h-5 w-5" /></button>
      </form>
    </div>
  );
}

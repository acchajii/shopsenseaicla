"use client";
import Link from "next/link";
import { byId } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function CompareBar() {
  const { compare, toggleCompare } = useStore();
  if (!compare.length) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-pop items-center gap-3 rounded-2xl border border-ink-700 bg-ink-800 p-3 shadow-2xl">
      <div className="flex flex-1 gap-1">
        {compare.map((id) => (
          <button key={id} onClick={() => toggleCompare(id)} className="chip" title="Remove">{byId(id)?.emoji} ✕</button>
        ))}
      </div>
      <Link href="/compare" className="btn-primary">Compare ({compare.length})</Link>
    </div>
  );
}

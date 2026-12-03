import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-white">Page not found</h1>
      <p className="mb-6 mt-2 text-slate-400">That product or page doesn’t exist.</p>
      <Link href="/shop" className="btn-primary">Browse the shop</Link>
    </div>
  );
}

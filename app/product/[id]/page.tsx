import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { PRODUCTS, byId } from "@/lib/products";

export const generateStaticParams = () => PRODUCTS.map((p) => ({ id: p.id }));

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const p = byId(params.id);
  return p ? { title: p.name, description: p.description } : {};
}

export default function ProductPage({ params }: { params: { id: string } }) {
  const p = byId(params.id);
  if (!p) notFound();
  return <ProductView product={p} />;
}

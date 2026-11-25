import Catalog from "@/components/products/Catalog";
import { products } from "@/data/products";
import Link from "next/link";

export default function CollectionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        Find your fit
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">
        All styles
      </h1>
      <p className="mt-4 max-w-xl text-zinc-400">
        Browse our apparel collection with real product photos and multiple
        views.
      </p>
      <Link
        href="/showroom"
        className="mt-5 inline-flex text-sm text-zinc-300 underline underline-offset-4 transition hover:text-white"
      >
        Explore the virtual store
      </Link>
      <div className="mt-10">
        <Catalog products={products} showFilters />
      </div>
    </div>
  );
}

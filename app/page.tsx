import Hero from "@/components/homepage/Hero";
import Catalog from "@/components/products/Catalog";
import { products } from "@/data/products";
import Link from "next/link";

export default function Home() {
  const featuredProducts = [
    ...products.slice(0, 4),
    ...products.filter((product) => product.category === "Hoodies").slice(0, 4),
  ];

  return (
    <div>
      <Hero />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
              Everyday essentials
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              The collection
            </h2>
          </div>
          <Link
            href="/collections"
            className="text-sm text-zinc-300 underline underline-offset-4 transition hover:text-white"
          >
            View all {products.length} styles
          </Link>
        </div>
        <Catalog products={featuredProducts} />
      </section>
    </div>
  );
}
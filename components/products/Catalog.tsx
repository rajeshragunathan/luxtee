"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/products/ProductCard";
import type { Product } from "@/types/product";

type CatalogProps = {
  products: Product[];
  showFilters?: boolean;
};

type SortOrder = "featured" | "price-low" | "price-high" | "rating";

export default function Catalog({
  products,
  showFilters = false,
}: CatalogProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matching = products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        query.length === 0 ||
        `${product.name} ${product.category} ${product.material}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });

    switch (sortOrder) {
      case "price-low":
        return matching.sort((a, b) => a.price - b.price);
      case "price-high":
        return matching.sort((a, b) => b.price - a.price);
      case "rating":
        return matching.sort((a, b) => b.rating - a.rating);
      default:
        return matching;
    }
  }, [activeCategory, products, search, sortOrder]);

  return (
    <div>
      {showFilters && (
        <div className="mb-8 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="sr-only" htmlFor="catalog-search">
              Search T-shirts
            </label>
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search styles or materials"
              className="w-full rounded-full border border-zinc-700 bg-zinc-950 px-5 py-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-zinc-400 sm:max-w-sm"
            />
            <label className="flex items-center gap-3 text-sm text-zinc-400">
              Sort by
              <select
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(event.target.value as SortOrder)
                }
                className="rounded-full border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filter by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-4 py-2 text-xs transition ${
                  activeCategory === category
                    ? "border-white bg-white text-black"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-400 hover:text-white"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mb-5 text-xs text-zinc-500" aria-live="polite">
        {visibleProducts.length}{" "}
        {visibleProducts.length === 1 ? "style" : "styles"}
      </p>
      {visibleProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-zinc-800 px-6 py-16 text-center text-zinc-400">
          No T-shirts match that search. Try another name or category.
        </p>
      )}
    </div>
  );
}

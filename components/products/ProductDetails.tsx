"use client";

import Link from "next/link";
import { useState } from "react";
import ProductPhotoGallery from "@/components/products/ProductPhotoGallery";
import {
  getColorValue,
  getProductShowcaseColor,
} from "@/components/products/product-colors";
import { formatPrice } from "@/lib/format-price";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types/product";

export default function ProductDetails({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [selectedColor, setSelectedColor] = useState(
    getProductShowcaseColor(product),
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [added, setAdded] = useState(false);

  function addToCart() {
    addItem(product, selectedColor, selectedSize);
    setAdded(true);
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-2 md:gap-16 md:py-20">
      <div className="md:sticky md:top-28 md:self-start">
        <ProductPhotoGallery product={product} color={selectedColor} />
      </div>

      <div className="py-2">
        <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
          {product.category} · {product.material}
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
          {product.name}
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <p className="text-xl text-white">{formatPrice(product.price)}</p>
          {product.reviews > 0 && (
            <span className="text-sm text-zinc-500">
              ★ {product.rating.toFixed(1)} · {product.reviews} reviews
            </span>
          )}
        </div>
        <p className="mt-6 max-w-lg leading-7 text-zinc-400">
          {product.material === "Product details coming soon"
            ? "A versatile everyday layer. Choose your color and size to add it to your bag."
            : `A considered everyday staple in ${product.material.toLowerCase()}. Choose your color and fit to add it to your bag.`}
        </p>

        <div className="mt-9">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-medium text-white">Color</h2>
            <span className="text-sm text-zinc-400">{selectedColor}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {product.colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                aria-pressed={selectedColor === color}
                onClick={() => {
                  setSelectedColor(color);
                  setAdded(false);
                }}
                className={`h-9 w-9 rounded-full border-2 p-1 ${
                  selectedColor === color
                    ? "border-white"
                    : "border-transparent"
                }`}
              >
                <span
                  className="block h-full w-full rounded-full border border-white/20"
                  style={{ backgroundColor: getColorValue(color) }}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-medium text-white">Size</h2>
            <button
              type="button"
              className="text-xs text-zinc-400 underline underline-offset-4 hover:text-white"
            >
              Size guide
            </button>
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={selectedSize === size}
                onClick={() => {
                  setSelectedSize(size);
                  setAdded(false);
                }}
                className={`rounded-lg border px-2 py-3 text-sm transition ${
                  selectedSize === size
                    ? "border-white bg-white text-black"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-400"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={addToCart}
          className="mt-9 w-full rounded-full bg-white px-6 py-4 text-sm font-medium text-black transition hover:bg-zinc-200"
        >
          Add to bag · {formatPrice(product.price)}
        </button>
        {added && (
          <p className="mt-4 text-sm text-zinc-300" role="status">
            Added to your bag.{" "}
            <Link href="/cart" className="underline underline-offset-4">
              View cart
            </Link>
          </p>
        )}
        <div className="mt-8 border-t border-zinc-800 pt-6 text-sm leading-6 text-zinc-500">
          Premium feel. Everyday comfort. Easy to style.
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/format-price";
import ProductPhotoThumbnail from "@/components/products/ProductPhotoThumbnail";
import { products } from "@/data/products";

const productsById = new Map(products.map((product) => [product.id, product]));

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hasHydrated);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  if (!hydrated) {
    return (
      <section className="mx-auto max-w-5xl px-6 py-16 text-zinc-400">
        Loading your cart…
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-5xl flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
          Your bag
        </p>
        <h1 className="mt-4 text-4xl font-semibold text-white">
          Your cart is empty
        </h1>
        <p className="mt-4 text-zinc-400">
          Find a new everyday favorite in the collection.
        </p>
        <Link
          href="/collections"
          className="mt-8 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-zinc-200"
        >
          Explore the collection
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        Your bag
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-semibold text-white">Shopping cart</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm text-zinc-400 underline underline-offset-4 transition hover:text-white"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
        <div className="divide-y divide-zinc-800">
          {items.map((item) => (
            <article
              key={`${item.product.id}-${item.color}-${item.size}`}
              className="flex gap-5 py-6 first:pt-0"
            >
              <Link
                href={`/products/${item.product.slug}`}
                className="w-28 shrink-0 sm:w-36"
                aria-label={`View ${item.product.name}`}
              >
                <ProductPhotoThumbnail
                  product={
                    productsById.get(item.product.id) ?? {
                      ...item.product,
                      images: undefined,
                    }
                  }
                  color={item.color}
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 sm:flex-row">
                <div>
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="font-medium text-white hover:underline"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-2 text-sm text-zinc-400">
                    {item.color} · Size {item.size}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      removeItem(item.product.id, item.color, item.size)
                    }
                    className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-white"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
                  <div className="flex items-center rounded-full border border-zinc-700">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.product.name} quantity`}
                      onClick={() =>
                        updateQuantity(
                          item.product.id,
                          item.color,
                          item.size,
                          item.quantity - 1,
                        )
                      }
                      className="px-3 py-1.5 text-zinc-300 hover:text-white"
                    >
                      −
                    </button>
                    <span className="min-w-7 text-center text-sm text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.product.name} quantity`}
                      onClick={() =>
                        updateQuantity(
                          item.product.id,
                          item.color,
                          item.size,
                          item.quantity + 1,
                        )
                      }
                      className="px-3 py-1.5 text-zinc-300 hover:text-white"
                    >
                      +
                    </button>
                  </div>
                  <p className="font-medium text-white">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="h-fit rounded-2xl border border-zinc-800 p-6">
          <h2 className="text-lg font-medium text-white">Order summary</h2>
          <div className="mt-6 flex justify-between text-sm text-zinc-400">
            <span>Subtotal</span>
            <span className="text-white">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-3 text-sm text-zinc-500">
            Shipping and taxes are calculated at checkout.
          </p>
          <Link
            href="/checkout"
            className="mt-7 block rounded-full bg-white px-6 py-3 text-center text-sm font-medium text-black transition hover:bg-zinc-200"
          >
            Continue to checkout
          </Link>
          <Link
            href="/collections"
            className="mt-4 block text-center text-sm text-zinc-400 underline underline-offset-4 hover:text-white"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}
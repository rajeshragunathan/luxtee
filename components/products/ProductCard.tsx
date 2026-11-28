import Link from "next/link";
import ProductPhotoThumbnail from "@/components/products/ProductPhotoThumbnail";
import {
  getColorValue,
  getProductShowcaseColor,
} from "@/components/products/product-colors";
import { formatPrice } from "@/lib/format-price";
import type { Product } from "@/types/product";

export default function ProductCard({ product }: { product: Product }) {
  const showcaseColor = getProductShowcaseColor(product);
  const visibleColors = [
    showcaseColor,
    ...product.colors.filter((color) => color !== showcaseColor),
  ].slice(0, 4);

  return (
    <article className="group">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative">
          <ProductPhotoThumbnail
            product={product}
            color={showcaseColor}
            puffed
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-zinc-700 opacity-0 transition group-hover:opacity-100">
            View details
          </span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              {product.category}
            </p>
            <h2 className="mt-1 text-sm font-medium text-white sm:text-base">
              {product.name}
            </h2>
          </div>
          <p className="shrink-0 text-sm text-zinc-200">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" aria-label="Available colors">
          {visibleColors.map((color) => (
            <span
              key={color}
              title={color}
              className="h-3 w-3 rounded-full border border-white/20"
              style={{ backgroundColor: getColorValue(color) }}
            />
          ))}
          {product.colors.length > 4 && (
            <span className="text-[10px] text-zinc-500">
              +{product.colors.length - 4}
            </span>
          )}
        </div>
        {product.reviews > 0 && (
          <span className="text-xs text-zinc-500">
            ★ {product.rating.toFixed(1)} ({product.reviews})
          </span>
        )}
      </div>
    </article>
  );
}
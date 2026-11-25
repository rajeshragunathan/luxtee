"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/types/product";

type PhotoSide = "front" | "back" | "side";

const availableViews = (product: Product): PhotoSide[] =>
  (["front", "back", "side"] as const).filter((side) =>
    Boolean(product.images?.[side]),
  );

export default function ProductPhotoGallery({
  product,
  color,
}: {
  product: Product;
  color: string;
}) {
  const views = availableViews(product);
  const [side, setSide] = useState<PhotoSide>("front");
  const image = product.images?.[side];

  if (!image) {
    return (
      <p role="alert" className="rounded-xl bg-zinc-900 p-6 text-zinc-300">
        Product photos are unavailable.
      </p>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-zinc-800 bg-[#f2f0eb]">
        <Image
          src={image}
          alt={`${side[0].toUpperCase() + side.slice(1)} view of the ${color} ${product.name}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          unoptimized
          className="pointer-events-none object-contain"
          preload
        />
      </div>
      <div
        role="group"
        aria-label="Product photo views"
        className="mt-3 flex justify-center gap-2"
      >
        {views.map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={side === view}
            onClick={() => setSide(view)}
            className={`rounded-full border px-4 py-2 text-xs transition ${
              side === view
                ? "border-zinc-500 bg-zinc-800 text-white"
                : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
            }`}
          >
            {view[0].toUpperCase() + view.slice(1)}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-zinc-500">
        Product photos · {views.join(", ")} views
      </p>
    </div>
  );
}

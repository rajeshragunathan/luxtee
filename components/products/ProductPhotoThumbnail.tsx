import Image from "next/image";
import type { Product } from "@/types/product";

export default function ProductPhotoThumbnail({
  product,
  color,
}: {
  product: Product;
  color: string;
}) {
  const image = product.images?.front;

  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#f2f0eb]">
      {image ? (
        <Image
          src={image}
          alt={`Front view of the ${color} ${product.name}`}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          unoptimized
          className="object-contain"
        />
      ) : (
        <div
          role="img"
          aria-label={`Photo unavailable for ${product.name}`}
          className="flex h-full items-center justify-center px-4 text-center text-xs text-zinc-500"
        >
          Product photo unavailable
        </div>
      )}
    </div>
  );
}

import Image from "next/image";
import PuffedGarmentThumbnail from "@/components/products/PuffedGarmentThumbnail";
import type { Product } from "@/types/product";

export default function ProductPhotoThumbnail({
  product,
  color,
  puffed = false,
}: {
  product: Product;
  color: string;
  puffed?: boolean;
}) {
  const image = product.images?.front;

  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#f2f0eb]">
      {image && puffed && product.images?.back ? (
        <PuffedGarmentThumbnail
          front={image}
          back={product.images.back}
          alt={`Front view of the ${color} ${product.name}`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      ) : image ? (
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

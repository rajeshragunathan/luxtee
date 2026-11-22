import type { Product } from "@/types/product";
import { getColorValue } from "@/components/products/product-colors";

export default function ProductArtwork({
  product,
  color = product.colors[0] ?? "Black",
}: {
  product: Product;
  color?: string;
}) {
  const shirtColor = getColorValue(color);

  return (
    <div
      role="img"
      aria-label={`Illustrative ${color} T-shirt preview for ${product.name}`}
      className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#f2f0eb]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,_#ffffff_0%,_#f2f0eb_72%)]" />
      <span className="absolute left-4 top-4 z-10 text-[9px] font-medium uppercase tracking-[0.22em] text-zinc-500">
        LuxTee / {product.id}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 500"
        className="absolute inset-0 h-full w-full"
      >
        <ellipse cx="200" cy="414" rx="91" ry="15" fill="#171717" opacity=".1" />
        <path
          d="M151 84 179 72c8 19 21 29 41 29s33-10 41-29l28 12 70 58-43 63-35-23v207c-38 15-92 15-130 0V182l-35 23-43-63 70-58Z"
          fill={shirtColor}
          stroke="#171717"
          strokeOpacity=".12"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M179 74c8 20 21 30 41 30s33-10 41-30"
          fill="none"
          stroke="#171717"
          strokeOpacity=".22"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M200 205v108"
          stroke="#ffffff"
          strokeOpacity=".22"
          strokeWidth="2"
        />
        {(product.category === "Graphic" || product.category === "Limited") && (
          <text
            x="200"
            y="258"
            textAnchor="middle"
            fill={
              shirtColor === "#f4f2ec" || shirtColor === "#e9e1d2"
                ? "#242424"
                : "#f4f2ec"
            }
            fontSize="12"
            fontFamily="Arial, sans-serif"
            letterSpacing="3"
          >
            LUX / 01
          </text>
        )}
      </svg>
      <span className="absolute bottom-4 right-4 z-10 text-[9px] uppercase tracking-[0.18em] text-zinc-500">
        Color · {color}
      </span>
    </div>
  );
}

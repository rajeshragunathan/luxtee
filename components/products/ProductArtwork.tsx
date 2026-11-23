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
  const isLightShirt =
    shirtColor === "#f4f2ec" ||
    shirtColor === "#e9e1d2" ||
    shirtColor === "#cdbda3" ||
    shirtColor === "#cbb89a" ||
    shirtColor === "#e3b72f";
  const artworkId = product.id.toLowerCase().replace(/[^a-z0-9]/g, "");
  const printColor = isLightShirt ? "#49443d" : "#f4f2ec";

  return (
    <div
      role="img"
      aria-label={`${color} ${product.name} hanging on a wooden hanger`}
      className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#f2f0eb]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 400 500"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={`${artworkId}-wall`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbfaf7" />
            <stop offset=".58" stopColor="#f1eee8" />
            <stop offset="1" stopColor="#e9e5dd" />
          </linearGradient>
          <linearGradient id={`${artworkId}-shirt`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={shirtColor} />
            <stop offset=".18" stopColor={shirtColor} />
            <stop offset=".5" stopColor={shirtColor} />
            <stop offset=".82" stopColor={shirtColor} />
            <stop offset="1" stopColor={shirtColor} />
          </linearGradient>
          <linearGradient id={`${artworkId}-wood`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d8b27e" />
            <stop offset=".45" stopColor="#bd8f5d" />
            <stop offset="1" stopColor="#9b7049" />
          </linearGradient>
          <linearGradient id={`${artworkId}-fabric-shadow`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#11100f" stopOpacity=".16" />
            <stop offset=".18" stopColor="#ffffff" stopOpacity=".13" />
            <stop offset=".5" stopColor="#ffffff" stopOpacity=".03" />
            <stop offset=".84" stopColor="#ffffff" stopOpacity=".12" />
            <stop offset="1" stopColor="#11100f" stopOpacity=".12" />
          </linearGradient>
          <filter
            id={`${artworkId}-shadow`}
            x="-30%"
            y="-20%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <pattern
            id={`${artworkId}-grain`}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 1h5M0 4h5" stroke="#ffffff" strokeOpacity=".12" />
          </pattern>
        </defs>

        <rect width="400" height="500" fill={`url(#${artworkId}-wall)`} />
        <path d="M0 402h400v98H0z" fill="#e9e5dd" opacity=".28" />
        <path d="M0 401.5h400" stroke="#d8d2c8" strokeOpacity=".42" />
        <ellipse
          cx="204"
          cy="427"
          rx="103"
          ry="18"
          fill="#29251f"
          opacity=".16"
          filter={`url(#${artworkId}-shadow)`}
        />
        <path
          d="M200 25v40c0 11-22 21-31 34"
          fill="none"
          stroke="#817d75"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M200 26c-8 0-13 6-13 13 0 6 4 10 10 11"
          fill="none"
          stroke="#aaa59c"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="200" cy="25" r="7" fill="#c8c3ba" />

        <path
          d="M200 92 91 158l109 40 109-40L200 92Z"
          fill={`url(#${artworkId}-wood)`}
          stroke="#946c47"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="m109 158 91-50 91 50-91 29-91-29Z"
          fill="none"
          stroke="#f0d2a7"
          strokeOpacity=".42"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M200 92v13"
          stroke="#87603f"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M200 89c-13 0-17-12-10-20 5-6 14-7 17-17"
          fill="none"
          stroke="#817d75"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          d="M151 127 177 116c5 20 14 31 23 31s18-11 23-31l26 11 67 52-38 55-32-21v194c-37 14-75 14-112 0V213l-32 21-38-55 67-52Z"
          fill="#25211d"
          opacity=".16"
          transform="translate(5 9)"
          filter={`url(#${artworkId}-shadow)`}
        />
        <path
          d="M151 127 177 116c5 20 14 31 23 31s18-11 23-31l26 11 67 52-38 55-32-21v194c-37 14-75 14-112 0V213l-32 21-38-55 67-52Z"
          fill={`url(#${artworkId}-shirt)`}
          stroke="#29251f"
          strokeOpacity=".16"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M177 117c5 20 14 30 23 30s18-10 23-30"
          fill="none"
          stroke={printColor}
          strokeOpacity=".24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M151 127 177 116c5 20 14 31 23 31s18-11 23-31l26 11 67 52-38 55-32-21v194c-37 14-75 14-112 0V213l-32 21-38-55 67-52Z"
          fill={`url(#${artworkId}-fabric-shadow)`}
        />
        <path
          d="M146 137c-6 28-8 51-8 77v187M254 137c6 28 8 51 8 77v187"
          fill="none"
          stroke={printColor}
          strokeOpacity=".22"
          strokeWidth="1.5"
        />
        <path
          d="M143 406c36 12 78 12 114 0M159 222l-29 22M241 222l29 22"
          fill="none"
          stroke={printColor}
          strokeOpacity=".38"
          strokeWidth="2"
        />
        <path
          d="M185 153q15 9 30 0"
          fill="none"
          stroke={printColor}
          strokeOpacity=".16"
          strokeWidth="1.5"
        />
        <rect
          x="145"
          y="151"
          width="110"
          height="258"
          fill={`url(#${artworkId}-grain)`}
          opacity=".45"
        />
        <rect
          x="175"
          y="158"
          width="50"
          height="12"
          fill={printColor}
          opacity=".82"
          rx="2"
        />
        <text
          x="200"
          y="167"
          textAnchor="middle"
          fill={isLightShirt ? "#f8f6f1" : "#403b34"}
          fontSize="6"
          fontFamily="Arial, sans-serif"
          letterSpacing="1.1"
        >
          LUXTEE
        </text>
        {(product.category === "Graphic" || product.category === "Limited") && (
          <text
            x="200"
            y="276"
            textAnchor="middle"
            fill={printColor}
            fillOpacity=".86"
            fontSize="9"
            fontFamily="Arial, sans-serif"
            letterSpacing="2"
          >
            LUX / 01
          </text>
        )}
      </svg>
      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-[9px] uppercase tracking-[0.18em] text-zinc-500">
        <span>LuxTee · {product.id}</span>
        <span>Color · {color}</span>
      </div>
    </div>
  );
}

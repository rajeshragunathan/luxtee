import type { Product } from "@/types/product";

const colorValues: Record<string, string> = {
  beige: "#cdbda3",
  black: "#191817",
  "black / charcoal": "#343332",
  blue: "#527ca4",
  charcoal: "#4b4b4b",
  chocolate: "#604639",
  cream: "#e9e1d2",
  "dusty blue": "#8299aa",
  "faded black": "#51514e",
  "forest green": "#365846",
  green: "#4e704e",
  grey: "#8a8a86",
  maroon: "#641b26",
  olive: "#687052",
  mocha: "#765b4a",
  navy: "#172d4b",
  red: "#c51f27",
  sand: "#cbb89a",
  stone: "#96948b",
  "stone grey": "#858783",
  "sky blue": "#98b6c8",
  "vintage brown": "#795b49",
  white: "#f4f2ec",
  yellow: "#e3b72f",
};

const showcasePalette = ["Red", "Black", "White", "Navy", "Maroon", "Yellow"];

export function getColorValue(color: string) {
  return colorValues[color.toLowerCase()] ?? "#777777";
}

export function getProductShowcaseColor(product: Product) {
  const imageColor =
    product.images?.color ?? (product.images?.front ? "White" : null);
  if (imageColor && product.colors.includes(imageColor)) {
    return imageColor;
  }

  if (product.images?.front && product.colors.includes("White")) {
    return "White";
  }

  const productNumber = Number(product.id.match(/\d+/)?.[0] ?? 1);
  const preferredColor = showcasePalette[(productNumber - 1) % showcasePalette.length];
  if (product.colors.includes(preferredColor)) {
    return preferredColor;
  }

  const availablePaletteColor = showcasePalette.find((color) =>
    product.colors.includes(color),
  );
  return availablePaletteColor ?? product.colors[0] ?? "Black";
}

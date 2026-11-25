import type { Product } from "@/types/product";

type ProductImageGroup = {
  sourceFolder: string;
  assetFolder: string;
  category: string;
  idPrefix: string;
  slugPrefix: string;
  namePrefix: string;
  sourceIds: string[];
  pricePool: number[];
  colorFor: (sourceId: string) => string;
};

const ids = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, index) =>
    String(start + index),
  );

const productImageGroups: ProductImageGroup[] = [
  {
    sourceFolder: "collar",
    assetFolder: "collared-polos",
    category: "Collared Polos",
    idPrefix: "POL",
    slugPrefix: "collared-polo",
    namePrefix: "Accent Collar Polo",
    sourceIds: ids(1, 18),
    pricePool: [799, 899, 999, 1099, 1199],
    colorFor: (sourceId) =>
      ["13", "15", "17", "18"].includes(sourceId) ? "Yellow" : "White",
  },
  {
    sourceFolder: "round-neck",
    assetFolder: "round-neck-tees",
    category: "Round-Neck Tees",
    idPrefix: "RNT",
    slugPrefix: "round-neck-tee",
    namePrefix: "Contrast Crew Tee",
    sourceIds: ids(17, 22),
    pricePool: [799, 899, 999, 1099],
    colorFor: () => "White",
  },
  {
    sourceFolder: "high-neck",
    assetFolder: "high-neck-tops",
    category: "High-Neck Track Tops",
    idPrefix: "HNT",
    slugPrefix: "high-neck-track-top",
    namePrefix: "Mock-Neck Track Top",
    sourceIds: ids(32, 40),
    pricePool: [1099, 1199, 1299, 1399, 1499],
    colorFor: (sourceId) =>
      Number(sourceId) % 2 === 1 ? "Black / Charcoal" : "Black",
  },
  {
    sourceFolder: "high-neck-side-pocket",
    assetFolder: "high-neck-pocket-tops",
    category: "High-Neck Pocket Tops",
    idPrefix: "HNP",
    slugPrefix: "high-neck-pocket-top",
    namePrefix: "Pocket Mock-Neck Top",
    sourceIds: ids(32, 40),
    pricePool: [1199, 1299, 1399, 1499, 1599],
    colorFor: (sourceId) =>
      Number(sourceId) % 2 === 1 ? "Black / Charcoal" : "Black",
  },
  {
    sourceFolder: "hoodie",
    assetFolder: "hoodies",
    category: "Hoodies",
    idPrefix: "HOD",
    slugPrefix: "hoodie",
    namePrefix: "Everyday Hoodie",
    sourceIds: ids(23, 31),
    pricePool: [1299, 1399, 1499, 1599, 1699],
    colorFor: (sourceId) =>
      ["24", "26", "28", "30"].includes(sourceId)
        ? "Black / Charcoal"
        : "Black",
  },
  {
    sourceFolder: "sports-jersey",
    assetFolder: "sports-jerseys",
    category: "Sports Jerseys",
    idPrefix: "SPJ",
    slugPrefix: "sports-jersey",
    namePrefix: "Blue-Accent Sports Jersey",
    sourceIds: ids(41, 49),
    pricePool: [999, 1099, 1199, 1299, 1399],
    colorFor: () => "White",
  },
  {
    sourceFolder: "others",
    assetFolder: "training-tops",
    category: "Training Layers",
    idPrefix: "TRL",
    slugPrefix: "training-layer",
    namePrefix: "Mock-Neck Training Layer",
    sourceIds: ["r0", "r1", "r2", "r3", "r4", "r5"],
    pricePool: [1099, 1199, 1299, 1399, 1499],
    colorFor: (sourceId) => {
      if (sourceId === "r0") {
        return "White";
      }
      return ["r2", "r4"].includes(sourceId) ? "Black / Charcoal" : "Black";
    },
  },
];

function randomPrice(pool: number[], seed: string) {
  let hash = 0x811c9dc5;
  for (const character of seed) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 0x01000193);
  }
  return pool[(hash >>> 0) % pool.length];
}

const productsByGroup = productImageGroups.map((group) =>
  group.sourceIds.map((sourceId, index): Product => {
    const number = String(index + 1).padStart(2, "0");
    const color = group.colorFor(sourceId);
    const imageBase = `/images/products/catalog/${group.assetFolder}/${sourceId}`;

    return {
      id: `${group.idPrefix}${number}`,
      slug: `${group.slugPrefix}-${number}`,
      name: `${group.namePrefix} ${number}`,
      category: group.category,
      price: randomPrice(group.pricePool, `${group.sourceFolder}/${sourceId}`),
      rating: 0,
      reviews: 0,
      material: "Product details coming soon",
      colors: [color],
      sizes: ["S", "M", "L", "XL"],
      images: {
        front: `${imageBase}-f.webp`,
        back: `${imageBase}-b.webp`,
        side: `${imageBase}-s.webp`,
        color,
      },
    };
  }),
);

export const products: Product[] = [];
const productCount = Math.max(...productsByGroup.map((group) => group.length));
for (let index = 0; index < productCount; index += 1) {
  for (const group of productsByGroup) {
    const product = group[index];
    if (product) {
      products.push(product);
    }
  }
}

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  material: string;
  colors: string[];
  sizes: string[];

  images?: {
    front: string;
    back: string;
    side: string;
    lifestyle: string;
    fabric: string;
  };
};
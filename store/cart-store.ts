import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/product";

export type CartItem = {
  product: Product;
  color: string;
  size: string;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  hasHydrated: boolean;
  addItem: (product: Product, color: string, size: string) => void;
  updateQuantity: (
    productId: string,
    color: string,
    size: string,
    quantity: number,
  ) => void;
  removeItem: (productId: string, color: string, size: string) => void;
  clearCart: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      addItem: (product, color, size) =>
        set((state) => {
          const existingItem = state.items.find(
            (item) =>
              item.product.id === product.id &&
              item.color === color &&
              item.size === size,
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item === existingItem
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            };
          }

          return {
            items: [...state.items, { product, color, size, quantity: 1 }],
          };
        }),
      updateQuantity: (productId, color, size, quantity) =>
        set((state) => ({
          items:
            quantity < 1
              ? state.items.filter(
                  (item) =>
                    item.product.id !== productId ||
                    item.color !== color ||
                    item.size !== size,
                )
              : state.items.map((item) =>
                  item.product.id === productId &&
                  item.color === color &&
                  item.size === size
                    ? { ...item, quantity }
                    : item,
                ),
        })),
      removeItem: (productId, color, size) =>
        set((state) => ({
          items: state.items.filter(
            (item) =>
              item.product.id !== productId ||
              item.color !== color ||
              item.size !== size,
          ),
        })),
      clearCart: () => set({ items: [] }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "luxtee-cart",
      skipHydration: true,
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Could not restore the LuxTee cart.", error);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
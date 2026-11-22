"use client";

import { useCartStore } from "@/store/cart-store";

export default function CartCount() {
  const count = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const hydrated = useCartStore((state) => state.hasHydrated);

  return hydrated && count > 0 ? (
    <span aria-label={`${count} items`} className="text-zinc-400">
      {" "}
      ({count})
    </span>
  ) : null;
}

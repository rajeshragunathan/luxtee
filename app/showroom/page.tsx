import Showroom from "@/components/showroom/Showroom";
import { products } from "@/data/products";

export default function ShowroomPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-14 sm:py-20">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        LuxTee / Flagship store
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">
        Take a look around.
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-zinc-400">
        Walk through the store, browse the display rails, and click any T-shirt
        to see its details.
      </p>
      <div className="mt-10">
        <Showroom products={products} />
      </div>
    </div>
  );
}

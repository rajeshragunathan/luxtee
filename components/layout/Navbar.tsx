import Link from "next/link";
import CartCount from "@/components/cart/CartCount";
import ThemeToggle from "@/components/layout/ThemeToggle";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black">
      <div className="mx-auto flex max-w-7xl items-center justify-between p-4">
        <Link href="/">
          <h1 className="text-2xl font-bold text-white">
            LUXTEE
          </h1>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex gap-2 text-[10px] text-zinc-300 sm:gap-6 sm:text-sm"
        >
          <Link className="transition hover:text-white" href="/">
            Home
          </Link>
          <Link className="transition hover:text-white" href="/collections">
            Collections
          </Link>
          <Link className="transition hover:text-white" href="/milestones">
            Journey
          </Link>
          <Link className="transition hover:text-white" href="/showroom">
            <span className="sm:hidden">3D</span>
            <span className="hidden sm:inline">3D store</span>
          </Link>
          <Link className="transition hover:text-white" href="/cart">
            Cart <CartCount />
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative flex min-h-[68vh] items-center justify-center overflow-hidden border-b border-zinc-900 bg-black px-6 py-24 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800/35 via-black to-black" />
      <div className="relative max-w-3xl text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-zinc-400">
          Made for everyday
        </p>
        <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight sm:text-7xl">
          Premium cotton.
          <br />
          Timeless style.
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-zinc-400 sm:text-lg">
          Considered fits and lasting comfort, made to be worn on repeat.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/showroom"
            className="inline-flex rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition hover:bg-zinc-200"
          >
            Enter the virtual store
          </Link>
          <Link
            href="/collections"
            className="inline-flex rounded-full border border-zinc-600 px-7 py-3.5 text-sm font-medium text-white transition hover:border-zinc-300"
          >
            Shop all T-shirts
          </Link>
        </div>
      </div>
    </section>
  );
}
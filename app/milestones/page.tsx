import Link from "next/link";

const milestones = [
  {
    number: "01",
    name: "MVP 1",
    title: "The online storefront",
    description:
      "A familiar shopping website established the foundation for browsing and buying LuxTee products.",
    features: [
      "Homepage and product collections",
      "Product information and selection",
      "A standard shopping cart",
    ],
    archive: "Historical record - original source and demo were not retained",
  },
  {
    number: "02",
    name: "MVP 2",
    title: "The virtual room concept",
    description:
      "The shopping journey moved toward exploring products in style-led spaces instead of relying only on a conventional catalog.",
    features: [
      "A 2D room-based browsing direction",
      "Style areas such as relaxed fit and Atelier",
      "A bridge from catalog browsing to an in-store experience",
    ],
    archive: "Historical record - original source and demo were not retained",
  },
  {
    number: "03",
    name: "MVP 3",
    title: "The interactive 360° store",
    description:
      "The previous release introduced a walkable 3D showroom and rotating 3D product previews.",
    features: [
      "Walk the showroom with keyboard or on-screen controls",
      "Drag to look around or turn the store view",
      "Spin products, inspect colors, and continue to the cart",
    ],
    archive:
      "MVP 3 baseline - its 360-degree shopping experience continues in MVP 4",
  },
  {
    number: "04",
    name: "MVP 4 / In progress",
    title: "Studio presentation and themes",
    description:
      "The current iteration adds theme choice, a walk-in glass entrance, and a more considered boutique environment while preparing for original imagery.",
    features: [
      "Done: dark and light themes with a saved preference",
      "Done: exterior-to-interior glass entrance and daylight glazing",
      "Done: volumetric 3D T-shirts on hangers in the reference color palette",
      "Done: parallel showroom rails, pale oak, plaster walls, and layered ceiling",
    ],
    archive: "In progress - release snapshot not tagged yet",
  },
  {
    number: "05",
    name: "MVP 5 / Planned",
    title: "Photorealistic product studio",
    description:
      "A hybrid product experience combines studio-quality Blender renders with real-time, rotatable 3D garments in the store and on product pages.",
    features: [
      "Blender-authored shirt and hanger assets with realistic fabric and natural folds",
      "Photorealistic product renders in the available color palette",
      "Optimized GLB models for interactive 360° viewing",
      "Consistent product visuals across collections, details, cart, and showroom",
    ],
    archive: "Planned - asset workflow and first product proof of concept are next",
  },
];

export default function MilestonesPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-14 sm:py-20">
      <header className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
          LuxTee / Product journey
        </p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">
          From storefront to virtual store.
        </h1>
        <p className="mt-4 leading-7 text-zinc-400">
          Each MVP marks a step in making T-shirt shopping feel more like
          discovering products in person.
        </p>
      </header>

      <section
        aria-label="LuxTee MVP milestones"
        className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5"
      >
        {milestones.map((milestone) => (
          <article
            key={milestone.number}
            className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8"
          >
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
              {milestone.name} / Checkpoint {milestone.number}
            </p>
            <h2 className="mt-5 text-2xl font-semibold text-white">
              {milestone.title}
            </h2>
            <p className="mt-3 min-h-20 leading-7 text-zinc-400">
              {milestone.description}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-300">
              {milestone.features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <span aria-hidden="true" className="text-zinc-500">
                    -
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <p className="mt-auto border-t border-zinc-800 pt-6 text-xs leading-5 text-zinc-500">
              {milestone.archive}
            </p>
            {milestone.number === "03" && (
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <Link
                  className="text-white underline underline-offset-4 transition hover:text-zinc-300"
                  href="/showroom"
                >
                  Explore the 3D store
                </Link>
                <Link
                  className="text-white underline underline-offset-4 transition hover:text-zinc-300"
                  href="/products/essential-oversized-tee"
                >
                  Spin a product
                </Link>
              </div>
            )}
          </article>
        ))}
      </section>

      <p className="mt-8 max-w-3xl text-sm leading-6 text-zinc-500">
        MVP 1 and MVP 2 are documented from project history; their original
        code and runnable demos are not available. The feature summaries are
        retrospective, not archived builds. MVP 3 is the baseline; MVP 4 is
        currently in progress; MVP 5 is planned.
      </p>
    </div>
  );
}

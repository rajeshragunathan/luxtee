# LuxTee MVP history

This record distinguishes preserved code from milestones reconstructed from
the project history. MVP 1 and MVP 2 source code was not retained, so these
entries are historical descriptions rather than runnable releases.

## MVP 1 - The online storefront

**Experience:** A traditional website-based T-shirt shopping experience.

- Homepage and product collections
- Product information and selection
- Standard shopping cart

**Preservation status:** Retrospective record only. No source snapshot or
runnable demo is available.

## MVP 2 - The virtual room concept

**Experience:** A 2D room-based direction for browsing T-shirts by style, such
as relaxed fit or Atelier, rather than treating the experience as only another
catalog filter.

- Room-led product discovery
- Style areas for different T-shirt fits and aesthetics
- Transition from a conventional catalog toward an in-store experience

**Preservation status:** Retrospective record only. The original implementation
is not available to restore or demo.

## MVP 3 - The interactive 360-degree store

**Experience:** The previous release baseline for the current MVP 4 work.

- Walkable 3D showroom with keyboard and on-screen movement controls
- Drag-to-look and store rotation controls
- Rotating 3D product previews with color selection
- Existing catalog and cart shopping flow

**Preservation status:** Keep the MVP 3 source at its original Git commit/tag.
If `mvp-3` has not been tagged yet, tag the MVP 3 baseline commit, not a commit
that includes MVP 4 changes:

```powershell
git tag -a mvp-3 -m "MVP 3: interactive 360 degree store"
```

Do not create `mvp-1` or `mvp-2` source tags pointing at this current build;
that would falsely imply those earlier implementations are recoverable. If
screenshots or recordings of those versions become available, add them as
historical media without presenting them as live demos.

## MVP 4 - Studio presentation and themes (complete)

**Completed enhancements:** A dark/light theme switch with the selected
preference saved between visits; the showroom now has a walk-in glazed
entrance, daylight glazing, pale oak flooring, plaster walls, parallel clothing
rails, and a white ceiling with layered beige soffits, brown trim, and cove
lighting. T-shirts now use fuller 3D geometry and wooden hangers in the
showroom; catalog and cart previews render the same models in the reference
red, black, white, navy, maroon, and yellow palette.

**Preservation status:** Completed and preserved at the `mvp-4` tag.

## MVP 5 - Real product photo catalog (in progress)

**Goal:** Use supplied product images across the catalog, product pages, cart,
and showroom instead of generated garment imagery.

**Selected approach:** Use the front, back, and side images supplied in
`docs/`, optimized as WebP for the website. Preserve the front and back photos
as textures on gently inflated 3D garment surfaces, shaped from each photo's
transparent silhouette. Keep the 3D wooden hangers and avoid mismatched colored
garment backing.

**Current implementation:** 66 sample products now map to the seven image
folders in `docs/`: collared polos, round-neck tees, high-neck track tops,
pocket high-neck tops, hoodies, sports jerseys, and training layers. Each
product has front, back, and side photos used in collection cards, product
galleries, cart thumbnails, and showroom displays. Draft prices are assigned
deterministically from category-specific ranges between ₹799 and ₹1,699;
sample sizes are S–XL, and unconfirmed material/review details are not invented.
The collection cards and showroom map the supplied front and back product
photos onto softly inflated surfaces. Each surface follows the alpha silhouette
and rounds outward from the garment's edges; the photos remain the visible
fabric. The supplied 3D wooden hangers remain separate from the garments.

**Preservation status:** In progress on its feature branch. Mark it complete
and create the `mvp-5` tag only after the full scope is validated and committed.

## Future checkpoints

For each future MVP, record its goal and features here, validate the build, then
commit and create a new annotated tag (for example, `mvp-6`). Keep the
milestones page in sync and link a live demo only when that version is
preserved and deployed.

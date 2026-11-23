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

## MVP 4 - Studio presentation and themes (in progress)

**Completed enhancements:** A dark/light theme switch with the selected
preference saved between visits; the showroom now has a walk-in glazed
entrance, daylight glazing, pale oak flooring, plaster walls, parallel clothing
rails, and a white ceiling with layered beige soffits, brown trim, and cove
lighting. T-shirts now use fuller 3D geometry and wooden hangers in the
showroom; catalog and cart previews render the same models in the reference
red, black, white, navy, maroon, and yellow palette.

**Preservation status:** In progress. Do not tag this work as a completed MVP
until its scope is finished, validated, and committed.

## MVP 5 - Photorealistic product studio (planned)

**Goal:** Bring the product presentation closer to studio photography while
retaining interactive 360-degree exploration.

**Selected approach:** A hybrid workflow. Create product assets and
photorealistic studio renders in Blender; export optimized GLB models for
real-time rendering and color changes in Three.js.

**Planned deliverables:**

- Build and validate one hero T-shirt model, including realistic fabric,
  stitching, collar, drape, and hanger.
- Produce consistent studio renders in the available product colors and useful
  front, back, and detail views.
- Export a web-optimized GLB for interactive 360-degree product viewing.
- Use the approved renders and model consistently in collection cards,
  product details, cart, and showroom displays.
- Validate visual quality, color accuracy, responsive behavior, and loading
  performance before expanding the asset set.

**First proof of concept:** Use a single T-shirt across a small sample of the
reference colors. Approve its Blender material, lighting, renders, and browser
GLB presentation before creating the remaining product assets.

**Preservation status:** Planned. Start MVP 5 work on its feature branch; only
mark it complete and create the `mvp-5` tag after the scope is validated and
committed.

## Future checkpoints

For each future MVP, record its goal and features here, validate the build, then
commit and create a new annotated tag (for example, `mvp-6`). Keep the
milestones page in sync and link a live demo only when that version is
preserved and deployed.

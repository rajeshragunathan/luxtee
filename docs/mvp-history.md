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

**Experience:** The current LuxTee build.

- Walkable 3D showroom with keyboard and on-screen movement controls
- Drag-to-look and store rotation controls
- Rotating 3D product previews with color selection
- Existing catalog and cart shopping flow

**Preservation status:** Current source is available in this workspace. After
Git is set up and the current source is committed, tag the current baseline
before starting the next enhancement:

```powershell
git tag -a mvp-3 -m "MVP 3: interactive 360 degree store"
```

Do not create `mvp-1` or `mvp-2` source tags pointing at this current build;
that would falsely imply those earlier implementations are recoverable. If
screenshots or recordings of those versions become available, add them as
historical media without presenting them as live demos.

## Future checkpoints

For each future MVP, record its goal and features here, validate the build, then
commit and create a new annotated tag (for example, `mvp-4`). Keep the
milestones page in sync and link a live demo only when that version is
preserved and deployed.

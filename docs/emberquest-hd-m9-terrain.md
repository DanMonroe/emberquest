# Sea of Misdirection — Tideforged fortress

Approved concept: [single-wall fortress](images/m9-tideforged-approved.webp). [Map composite](images/m9-tideforged-review.webp) is a static art reference, not a live screenshot.

The HD artwork is a continuous registered painting, with two sculptural perimeter rings, embellished sand and three distinct dock treatments. The original raster and dependency tile-data (`2ae7f945878d1411c226eeaec87059aed78927d5`) keep authority for real geometry. The 410 outer wall cells are land-traversable; all 44 original Km inner wall cells retain their flags (43 blocked and one passable). Dock coordinates remain (20,5), (61,9), (36,31). The two teleport whirlpools, sign, chest and original map data are unchanged.

Four fallback quadrants and sixteen streamed patches are cut from one 1.25x registered master, retaining the original 3527×3564 world bounds. The map uses the existing HD terrain loader and classic fallback. Art is registered from a freeform concept; some stretching or original shoreline detail can remain where exact alignment takes priority. No gameplay geometry is modified. Review navigation and appearance on desktop and mobile before merging.

[Open the established ship review](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9&x=54&y=20&fog=soft&spawnpreview=whirlpool).

## Reproduction

Run `node scripts/register-tideforged.cjs docs/images/m9-tideforged-approved.webp docs/images/m9-coast-reference.webp tmp/m9-registration` in a checkout with pinned map data installed. The approved concept is registered using continuous polar bands and the original tile masks; the coast painting is the mainland detail source. The master can be split at the same 4×4 world boundaries as `regionalPatches('m9')` and four fallback boundaries from `WORLD_HD_PATCHES`.

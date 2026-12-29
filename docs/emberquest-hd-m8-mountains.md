# Embattled Cliffs — connected mountain ranges

Follow-up to the [HD map audit](emberquest-hd-map-audit.md) and [encounter/vessel catch-up](emberquest-hd-catchup.md). This is an art-only pass against map-data commit `2ae7f945878d1411c226eeaec87059aed78927d5` and the existing m8 streamed region art.

![Registered Embattled Cliffs map](images/embattled-cliffs-mountain-review.webp)

The actual mountain terrain comprises 137 tiles (Mm, Ms, Md), grouped into five connected components with 102, 15, 13, 4 and 3 tiles. Rather than a separate peak in each cell, the three new paintings render the western massif and its smaller crags, the southwestern ridge and the eastern edge range; northern summits and subsidiary peaks are linked by long rocky shoulders. The traversable hills, snowfield tiles and forested snow tiles are deliberately kept distinct from mountain tiles. Existing steep cliff/pass artwork is retained.

## Registration and preservation

- Mountain masks use the original staggered hex coordinates and connected-component adjacency. Each complete group is assigned to one reference crop, with feathering within the original mountain footprint. The program asserts that all 137 mountain centers are covered and no non-mountain pixel is modified before compression.
- Six streamed chunks have been replaced: r0c0, r0c3, r1c0, r1c1, r1c3 and r2c0. The other ten chunks are bit-identical. All 16 retain the original registered dimensions, bounds and names.
- Four native-resolution fallback quadrants are rebuilt from the same mosaic so the two zoom layers agree. WebP compression and downsampling may slightly change pixel values outside the painted mountain footprint, but no new terrain is drawn there.
- All tile data, travel/sight flags, doors, cliff passes, 229 portals, two geocache chests, 7 configured encounter types and the original Hilltop Cabin entrance at (6,20) are unchanged. The cabin's interior remains the existing HD art. Original water shading, bridges and paths are preserved in the mosaic.
- No new mountains are drawn on passable snow, hills or road terrain. No game code or gameplay behavior changes. The original map's pre-existing art outside the mountain footprint (including some outer-edge stretching and small hill repeats) was not corrected in this pass.

## Reproduction

`node scripts/refine-mountain-ranges.cjs m8 manifest.json` reads the existing regional mosaic and pinned map data. Manifest crop coordinates are in registered 1.25x pixels (4409x4455 mosaic). Three source paintings generated from the matching region reference are required; retain the original files separately.

| Key | X | Y | Width | Height |
|---|---:|---:|---:|---:|
| west | 0 | 300 | 1710 | 2390 |
| southwest | 0 | 2580 | 510 | 740 |
| east | 3940 | 800 | 469 | 820 |

Each manifest entry is an object with `key`, `x`, `y`, `width`, `height`, and `art` (the source painting path, relative to the manifest). The script verifies group coverage, image proportions, region dimensions and non-mountain pixel preservation. It can be run in a separate staging directory using the environment overrides documented at the top of the script.

## Review status

Static registration validated and the full map plus the cabin region visually reviewed. The preview image is a static composite, not a live screenshot. Desktop/mobile camera transitions, sight and movement checks, cabin entry/exit and the existing map's other art defects are still pending runtime review.

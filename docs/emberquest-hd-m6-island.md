# Island of Death — volcanic terrain overhaul

Base map-data revision: `2ae7f945878d1411c226eeaec87059aed78927d5`. Original m6 raster blob: `95700a281006ef3718156ff23f298df333e8147c`.

![Registered Island of Death overview](images/island-of-death-review.webp)

Repainted from four overlapping references, with connected multi-tile mountain ranges, weathered volcanic rock, coastal shallows, deep ocean and luminous molten channels. The registration build uses original raster color classes and logical terrain masks, limited local alignment and feathered overlaps to keep gameplay-relevant features legible; the original map data remains authoritative. Classic details remain on roads and bridges, and an extra unintended building from a source painting was excluded.

- The new view uses the existing regional terrain streaming infrastructure: 16 high-resolution WebP chunks (mosaic 4409×4455) and four native (3527×3564) fallback quadrants. All textures are below 2048 pixels in either dimension.
- Lava highlights are enabled on m6 only over applicable molten terrain, excluding bridge tiles. Original settings and classic art option still apply.
- Verified original m6 terrain contains 3300 tiles and 67 portal tiles, of which 66 lead to m5. The Marauder Hideout entrance at (29,22) arrives at final (47,63). Its return exits at (48,63) and (48,64) both lead to m6 (29,23); no portal, movement/sight flags, encounter configuration or puzzle logic was edited.
- The dungeon and encounter catch-up are separate passes. No unfinished dungeon artwork is enabled by this change.

Reproduce with `node scripts/register-volcanic-terrain.cjs m6 manifest.json` and the four generated source paintings. Manifest has keys, logical core crop bounds (x,y,w,h), overlapping source crop bounds (sx,sy,sw,sh), art paths and optional rejected rectangles. See script environment overrides for staging. Painting files are retained separately.

Static validation passed: all 20 texture dimensions and logical coverage, unique keys, lava filtering, original entrance and exit links, syntax checks. The assembled preview is not a live gameplay screenshot; runtime performance, zoom transitions, combat legibility and actual entrance/exit traversal still require testing.

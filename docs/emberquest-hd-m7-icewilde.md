# Icewilde HD terrain, Igloo and Hill Cemetery
Presentation-only overlays registered to original logical map images and terrain classes. Icewilde has 16 streamed detail textures and four native fallback quadrants; Hill Cemetery has four quadrants; Igloo has one interior texture. Original topology and map data are unchanged. Snow and sea ice are distinct from navigable water; mountain groups form connected ridges. Original road, bridge and portal features are protected during registration.

- Icewilde source raster Git blob: 49dbf7aa8b80c92b6e42eac75f1851b2262ad64d; 3527×3564.
- Igloo source raster Git blob: ede8860adb5d5b1771bfa0af81d3af00027ee2b0; 1314×1260.
- Hill Cemetery source raster Git blob: 75dea79eb05ae1bc4bb318725b2d21cc68d810d4; 2016×1980.
- Source terrain data pinned to DanMonroe/emberquest-map-data at 2ae7f945878d1411c226eeaec87059aed78927d5. Icewilde has 3300 tiles and 166 portal entries; Igloo at (45,5), Cemetery at (53,40). Both entrance/return paths and cache positions retained.
- Ship icebreaking capability remains the existing transport flag 16. Temporary cosmetic fractures are clipped to visible sea-ice cells, excluding bridges, respect water effects preference and do not change terrain or navigation.
- Review images: [Icewilde](images/icewilde-review.webp), [Igloo](images/igloo-review.webp), [Hill Cemetery](images/cemetery-review.webp).

## Direct mobile review
The existing `/play?map=…&x=…&y=…&fog=soft` URL parameters select the starting map and logical coordinates. These locations are traversable, non-portal tiles verified against the pinned original data. Use the draft deploy host, not the production game. Preview saves on that host may be updated as usual.

- [Northern Icewilde](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m7&x=45&y=6&fog=soft)
- [Mountain range](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m7&x=32&y=26&fog=soft)
- [Icebreaker docking area](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m7&x=39&y=35&fog=soft)
- [Igloo](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=igloo&x=15&y=7&fog=soft)
- [Hill Cemetery](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=cemetery&x=17&y=22&fog=soft)

## Encounter art
16 previously unrepainted enemy types (68 active original frame IDs), three HD atlases, and closed/open coffin textures are included. The remaining three types already have HD art. Original action names, frame cadence, logical frame size and collision stay unchanged. Longer original actions reuse the new key poses. The original Classic sprites remain available. Static checks validated the map dimensions, coordinate links, and every atlas frame; live-device gameplay verification remains a review task.

## Review polish
- Igloo: compact bedroll, woven rug, wall-side supplies, brazier and two animated lanterns. The three light anchors use existing walkable tiles; the existing exit, chest and collision topology are untouched. The props are decorative, not new obstacles.
- Hill Cemetery: moonlit gray-green grass, skeletal trees, weathered stones, subtle painted ground mist. Preserve gates, paths, cache and existing tile/encounter data.
- Existing skeletons in the cemetery use six HD ground-emergence poses, then the same HD idle. The first patrol is delayed by 875 ms for the animation, and combat/despawn cancels any return-to-patrol action. No changes to encounter rates, levels, damage or other skeletons. Classic or missing assets retain the original immediate spawn.
- Soft fog applies to all maps (no per-map allowlist), with the original darkness/FOV authoritative; use `fog=classic` to compare.

## Deterministic special-spawn review
[Watch a skeleton emerge in the cemetery](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=cemetery&x=20&y=16&fog=soft&spawnpreview=skeleton).
The explicit `spawnpreview=skeleton` option is restricted to the PR 42 Netlify deploy host, cemetery, and HD art. It selects the existing (21,15) skeleton-capable location, suppresses random encounters for the review scene, and triggers the real skeleton spawn after 2.5 seconds. The preview has four frames per second (half speed) so the poses are easy to see; regular gameplay remains eight frames per second. Refresh to replay. The same review registry can support future special entries or death animations; production and ordinary links retain normal encounters.

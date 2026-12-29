# Icewilde HD terrain, Igloo and Hill Cemetery
Presentation-only overlays registered to original logical map images and terrain classes. Icewilde has 16 streamed detail textures and four native fallback quadrants; Hill Cemetery has four quadrants; Igloo has one interior texture. Original topology and map data are unchanged. Snow and sea ice are distinct from navigable water; mountain groups form connected ridges. Original road, bridge and portal features are protected during registration.

- Icewilde source raster Git blob: 49dbf7aa8b80c92b6e42eac75f1851b2262ad64d; 3527×3564.
- Igloo source raster Git blob: ede8860adb5d5b1771bfa0af81d3af00027ee2b0; 1314×1260.
- Hill Cemetery source raster Git blob: 75dea79eb05ae1bc4bb318725b2d21cc68d810d4; 2016×1980.
- Source terrain data pinned to DanMonroe/emberquest-map-data at 2ae7f945878d1411c226eeaec87059aed78927d5. Icewilde has 3300 tiles and 166 portal entries; Igloo at (45,5), Cemetery at (53,40). Both entrance/return paths and cache positions retained.
- Ship icebreaking capability remains the existing transport flag 16. Temporary cosmetic fractures are clipped to visible sea-ice cells, excluding bridges, respect water effects preference and do not change terrain or navigation.
- Review images: [Icewilde](images/icewilde-review.webp), [Igloo](images/igloo-review.webp), [Hill Cemetery](images/cemetery-review.webp).

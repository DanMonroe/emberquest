# Marauder Hideout — lava dungeon HD artwork

Paired with the [Island of Death](emberquest-hd-m6-island.md). Original map-data dependency revision: `2ae7f945878d1411c226eeaec87059aed78927d5`; original final raster Git blob `a2ca1c5d0448b6878e22b837ed54986ecfe16a6c`.

![Registered full dungeon overview](images/marauder-hideout-review.webp)

The six overlapping high-detail paintings create coherent molten rock, dark stone routes and deep black chasms. The registration script matches original terrain classes and locally aligns content, with feathered overlaps. The ritual arena, bridge tiles, doors, marked features, puzzle lever/sign area, cache and exit tiles retain classic detail where needed. The original logical tile data and all gameplay logic remain untouched.

- 3300 original dungeon tiles; two exit tiles at (48,63) and (48,64) return to m6 (29,23). Island entrance (29,22) enters final (47,63).
- Unique Winged Demon spawn remains (26,11); Royal Ember brazier (26,7); original cache chest (18,25).
- Lava-ferry spawn at (34,57), original lever (40,61) with ferry move destination (38,59), and nearby sign (39,61) remain the original scripted objects. The separate HD hooded ferryman vessel is unchanged and not baked into the terrain.
- 16 streamed regions and six fallback patches (native 2664×4716; 1.25x mosaic 3330×5895), all textures below 2048 pixels in each dimension. Original classic fallback is used unless every fallback patch loads.
- Animated highlights are restricted to the source molten raster and visible lava tiles, not bridge tiles.

Reproduce using `node scripts/register-marauder-hideout.cjs final manifest.json` with the six generated paintings; required manifest entries describe core and overlapping reference bounds, matching script environment overrides for staging.

Static registration and coverage checked; displayed review is a composite rather than a live screenshot. Walking/boarding/lever interaction, obtaining the Royal Ember, boss combat, and zoom/fog behavior await live playtesting.

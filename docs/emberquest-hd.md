# EmberQuest HD — Royal Castle proof of concept

## Scope

Develop on `feature/emberquest-hd` only. No merge or production release until reviewed.
The initial implementation is the soft-fog renderer, enabled for Royal Castle on this branch.
Choose `/play?fog=classic` for the original rendering. Default: soft fog. Other maps remain classic.
The original RexBoard fog polygons and visibility logic remain authoritative; the new layer only adds darkness to revealed tile edges.
The organic feather is 24 logical pixels (up from 12), varying smoothly from 20–28 pixels in world space. It uses nearby finite boundary segments instead of infinite edge lines to round corners and reduce seams between equally visible hexes. Undiscovered tiles stay black. Small canvas textures are reused.

## Art direction and work remaining

- Original high-resolution hand-painted medieval fantasy art; slate-grey stone, plum and gold carpet, warm brass and wood.
- Target 4x source artwork (288 px per 72 px logical cell), with lower-resolution fallback and exact coordinate alignment. Large map images will need texture-size/GPU memory checks and potentially chunked rendering.
- Keep terrain, décor, characters, items, and effects separate. Generate new original artwork, not recreations of third-party game assets.
- Royal Castle decor: throne, banners, suits of armor, shelves, tables, barrels, crates, fireplace, sconces. Keep traversal and puzzle interactions intact.
- Inventory images and all open/closed world object states must match; preserve existing IDs, stats, hitboxes, and frame naming.
- Animation: small looping sprites, particles and shader effects instead of animated full-size maps. Prioritize torches, then water, foliage, and weather.
- Plan a Classic/HD graphics preference once the new assets are production-ready.

## Interface and inventory backlog

Dan requested three HD updates. Track them separately in the [review checklist](emberquest-hd-preview-checklist.md).

- **Top menu** — Refresh the entire in-game bar, including status, navigation and controls.
- **All dialogs** — Inventory every dialog and nested prompt before redesigning them, including infrequent and endgame states.
- **Inventory system** — Review how players find, inspect, unlock and manage equipment as well as the inventory screen itself.

## Verification and preview

1. Run existing tests plus the soft-fog unit tests.
2. Start the application via its existing development command.
3. Enter Royal Castle with a fresh local save; compare default fog and `?fog=classic`.
4. Move in all six directions and test sight-blocking walls, doors, saved previously explored tiles, transitions between maps, and camera zoom.
5. Check for exposed undiscovered tiles, visible seams between equally visible tiles, missing sprites, overlapping dark gradients, and texture leaks.
6. Verify both WebGL and canvas rendering, including mobile.
7. Only after validation, construct an exactly aligned replacement castle map with original new textures, and add a small matching gear/decor/animation set.

Concept images in the chat are art studies, not game maps or production-ready sprite atlases. No replacement art is installed in this initial implementation.

## Avatar personalization (HD follow-on)

Approved visual direction: cosmetic character customization with choices for body type, face, hair style/color, skin tone, facial hair, clothing palette, name and portrait. Use interchangeable, synchronized layers for base character, clothing, armor, helmet, held weapons/shield, cloak and effects. The inventory display and in-world avatar should reflect actual equipped gear. Keep hitboxes, movement, combat and saved character stats unchanged; do not introduce class mechanics until the later gameplay expansion. Preserve the existing avatar as the default and allow players to revisit cosmetic settings.

## Engine upgrade evaluation

First validate Royal Castle with the existing Phaser 3.23 / RexBoard 1.1.19 baseline. Evaluate Phaser 3.90 in a separate upgrade branch or commit sequence, including RexBoard compatibility, FOV, scene transitions, animation, input, texture memory and mobile rendering. Do not mix an untested engine upgrade with graphical changes; defer Phaser 4 migration pending a separate evaluation.

- Mobile follow-up: add optional touch-friendly six-direction movement controls without changing existing keyboard controls.

## Phone preview
- Six-direction touch pad supplies the same movement keys and existing collision/travel rules. Tap for one move, or hold to continue. Hide/show the pad at any time.
- A two-finger pinch changes camera zoom; a single short map tap uses the existing tile interaction. Treasure chest collision is unchanged.
- Compact toolbar and responsive consent/information dialogs; desktop inventory remains scrollable on small screens pending a dedicated mobile inventory redesign.
- Touch input is cleared on pause, pointer cancellation, focus loss, and route teardown.

## Landscape phone layout
- Phones show a rotate-to-landscape prompt in portrait. Orientation blocking is separate from dialog pause state; rotating back does not dismiss an active dialog.
- Landscape dialog panels are constrained to the safe viewport. Their scrollable contents and persistent Close/Continue actions are separate.
- The phone inventory uses horizontal category tabs and a scrolling list/details area; the desktop arrangement remains unchanged.

## Royal Castle storeroom artwork (first playable art patch)

- Original AI-assisted remaster of the existing castle layout and its wooden
  storeroom, crate room, adjacent stone passage, carpet and exterior water.
- The separate WebP detail layer is 1284 × 1225 source pixels, mapped to the
  original 650 × 620 logical region at (1170, 70). Its edges fade into the
  original map. It is drawn below the board, fog, avatar and interactive chest.
- Default HD art is enabled on Royal Castle. Reload with `?art=classic` to
  compare the original artwork without changing fog; the original map image
  remains loaded in either mode and is the fallback if the HD texture fails.
- This is a local, roughly 2× resolution pilot, not yet the 4× whole-map target.
  The rest of the castle, inventory, chest sprites and animations are unchanged.
- No map-data, collision, geocache, inventory or progression changes.

## Expanded Royal Castle embellishments

The Royal Castle preview now supports several registered artwork patches. The
original map remains the only gameplay map; `?art=classic` still skips all HD
patches without changing fog of war.

| Patch | Logical region (x, y, width, height) | Art direction |
| --- | --- | --- |
| Storeroom | 1170, 70, 650, 620 | Crates, barrels, sacks, detail |
| Banquet hall | 1750, 120, 850, 700 | Dressed tables, royal décor |
| Southern armory | 1430, 1280, 840, 710 | Weapon racks, shields, armor, banners |
| Western study | 540, 1150, 740, 770 | Bookcase, desk, rug, warm lighting |

All patches are compressed WebP assets with feathered outside edges. They are
primarily visual: furnishings are not interactive and do not define line of sight,
loot, equipment or puzzle mechanics. Individual furniture collision exceptions
are documented below; other decorative furniture may overlap an avatar at the
edge of a room. Individual patches fail back to the original map if
unavailable. The art is local to these rooms and their adjoining corridors,
not a complete castle or world replacement.

### Writing desk collision

The western study's writing desk occupies tile (14, 20). When its HD art
texture is available, this cell uses the existing impassable travel flag.
Other cells, sight costs, and original (Classic) map data are unchanged.
Furniture blockers are configured per art patch, on a scene-local copy of the
tile data, so missing artwork cannot leave invisible obstacles.

### Castle-wide furnishings, heraldry, gates and exterior sight

Four more artwork patches cover the northwest grain room and corridor, east
guardroom/reception chamber, small southern storeroom, and the central Ember
Chalice and treasure chambers and their main hallways. Heraldic banners vary
between burgundy, navy, green, gold and purple; the original purple carpets
remain. The ceremonial rooms use wall-mounted ornament and retain their
functional floor, chalice and gate positions. Newly embellished floor props
use the HD patch manifest's occupied hexes. Tall furniture also sets the
existing impassable sight cost (128); low furniture blocks movement only.
The study desk and chair share the desk's main occupied hex so the remaining
floor stays reachable. The interactive geocache chest hex is explicitly kept
reachable, and the original table and tall crate collision in the base map
is preserved.

The three iron gate orientations and wooden door have separate original HD
textures sized at four times the classic source pixels and displayed at the
original logical footprint. Gate IDs, offsets, unlocking, visibility and
removal remain unchanged. Wall-mounted heraldry and sconces do not occupy
hallway floor.

Castle FOV now rejects indoor-to-outdoor rays through solid exterior walls
unless they traverse an actual north or east gateway. Existing sight costs
and closed-door rules still apply, and this correction works in Classic and
HD art modes. Previously discovered tiles retain the game's existing dim
exploration memory.

A map connectivity audit using the original land travel flags confirmed no
newly disconnected unoccupied cells, with both geocache chest locations,
the Ember Chalice, and both exterior gateways remaining reachable in the
underlying map when their gameplay conditions permit.

### Castle entrances and moats

Four exterior-only artwork patches embellish the north bridge, east entrance
court and bridge, and the western and southern moat. The original map
continues to define all collision, water travel, visibility, gate unlocking,
and game progression. The layers are registered to the original map's
coordinates and use feathered alpha masks to keep the interior furnishings
unchanged; paths remain free of new obstacles. Locked iron gates retain
their existing visibility and movement rules. No change to exploration
memory or the solid-wall FOV correction.

### Castle ambient animation and dynamic lighting pilot

HD Castle only: a single 768×768 scene-local canvas texture is refreshed at
no more than 20 frames per second, positioned over the currently visible
hex region. It is drawn after the map artwork and before fog and agents.
The renderer has independent current-FOV and black cutaway-art masks, does not run on hidden
maps, and falls back to static artwork on errors. No new image downloads.

- Water glints on water-only hexes and small moving fountain spray/ripples.
- Selected foliage crowns and reeds gently sway using small feathered
  patches sampled from the existing art (not full-map animated textures).
- Calibrated fire sources add procedural flicker, embers, and luminous
  halos; the existing gameplay brazier is lit only after its normal action.
- Local light footprints use a radial gradient clipped by sampled rays
  that stop at sight-blocking hexes, including tall HD props and walls.
  The avatar casts directional ground shadows and closed iron gates cast
  approximate barred shadows when within a light footprint. Baked shadows
  and static illumination remain. This is a tile-level approximation, not
  per-pixel physical occlusion; wall-height and moving furniture shadows
  are not simulated.
- Settings & Help → Settings → Castle Visual Effects: individual water,
  foliage, fire, and dynamic lighting toggles, plus all-on/static presets.
  Persisted in the existing local settings record. Reduced-motion system
  preference defaults all effects off unless specifically saved otherwise.
  Fire-disabled freezes the cosmetic brazier sprite, not its gameplay.
  Classic-art mode skips the HD effects. No gameplay or FOV changes.

### Royal Ember showcase and inner gate visibility

The temporary Ember and gate artwork tours have ended. Legacy URL
parameters are accepted but ignored; normal gameplay determines the
flame and gate. The larger layered flame, rising embers and occluded room
glow appear when the Royal Ember is earned; motion and lighting preferences
remain independent. Interior road-coded thresholds (including the final
gate) remain classified as interior.

The new vault art is a separate feathered detail layer over the existing
room. The chest is still the original interactive sprite in normal play,
not a painted copy. Indoor and outdoor sign images preserve the original
72×79 logical sprite footprint and all sign interaction/message logic.
The Castle's current signs are indoors; the outdoor variant is selected
for outdoor maps, while Classic art retains the original sign.

### Location issue reports

Tap the map name / Report issue in the game header. The game pauses and
captures the current logical player hex (map ID, X, Y) and a small set of
graphics diagnostics. Describe a nearby problem and use Copy report or
the device's Share sheet (when supported). Paste the report into the
development conversation; a screenshot can be attached separately.
Reports do not transmit automatically, expose cache coordinates or
include saved game data. The captured hex is the player's position, not
necessarily the object being described.

### Shared item artwork, batch one

Default closed/open treasure chests now use matched 4× WebP textures
on every map in HD mode. The original animation state, tile, scale,
physics footprint and collection logic are retained; custom map chest
sprites and Classic mode keep the classic textures.
Sixteen starter and mid-tier item icons are remastered at 300×300
(weapons, armor, footwear, shields and jewelry). A presentation helper
selects HD artwork for inventory cards, slots, details and chest rewards.
The original item images and equipped doll layers remain intact.
Unconverted items fall back to their original images.

### Shared item artwork, batch two

Completed the remaining 42 distinct inventory image paths: ranged weapons,
advanced armor, robes, helmets, shields, gloves, bracers, rings, key,
tome, scroll, Waterhelm, Jester, all nine Dragon equipment items and the
Royal Ember. Every unique item icon referenced by the inventory model
now has a matching HD WebP. No item definitions, fire resistance,
unlock requirements, prices, equipped doll layers or sprites are changed.

### Terrain-aware map art direction

Before designing any subsequent map remaster, inspect the authoritative
tile data and register the artwork to the original hex grid. Interpret
`spdC` as the actual movement-speed multiplier (higher means faster in
the current implementation) and the movement-power calculation
(`2 - spdC`), rather than inferring cost from the terrain name. Use
readable differences in texture, path width, footing, slope, vegetation,
mud, rubble, snow and obstacles to communicate the existing movement costs.
Preserve `tF` travel flags and `sC`/`sF` sight behavior, including passable
routes, blocked hexes, gates, portals and water-access equipment. Tall
objects should visually correspond to sight blockers; low objects need
not block sight. Do not silently change costs to fit an illustration.
Before finalizing a new map, compare the cost/terrain/flag overlay to the
registered image and play-test representative slow, fast and blocked tiles.

Treat visibility as an independent visual variable: open/low terrain,
partial sight-cost terrain (thin or dense foliage, mist, etc. only where the
data specifies it), and opaque blockers need distinct visual cues. Confirm
fog of war from both sides of walls, doors, cliffs, foliage and other tall
objects, and preserve equipment-based visibility effects. A slow tile
may still be transparent; a fast/passable tile need not be transparent.

### Castle Grounds North (intro2) — outdoor remaster

The map has 22 columns × 19 rows. The source terrain data remains unchanged.
The original grid is flat-top, with center coordinates
`(10 + 54*x, 36 + 72*y - 36*(x % 2))`. New art is assembled from a generated
terrain atlas and feathered across the registered hex boundaries. Four
1728 × 1998 WebP quadrants display at 576 × 666 logical pixels. Load all four
or fall back to Classic; `?art=classic` also selects the original directly.

- Road: speed 1.2, sight cost 1; open dirt and small stones.
- Meadow: speed 1, sight cost 1; low varied grass and flowers.
- Forest: usually speed 0.65, sight cost 5; tall firs and broadleaf crowns.
  One forest hex has speed 1 but the same sight cost.
- Hills: speed 0.7, sight cost 1; low grassy or dry rocky terrain.
- Swamp: speed 0.3, sight cost 1; low wet reeds, not a tall obstacle.
- Mountain: distinguish partial sight cost 7, full blocker 128, and
  air-only terrain with sight cost 1. Travel flags remain authoritative.
- Water: original sea/air travel flags; bridge tiles permit land travel.
  Keep the two bridge approaches, the castle entrance, north exit,
  sign and chest positions, and the young ogre's original patrol.
- Soft fog now runs on this map; `?fog=classic` remains available.
- Existing water and foliage preferences animate only visible terrain
  with the same capped canvas budget. Water effects exclude bridge tiles.
  Castle-only flame and light effects are not carried into the grounds.
  Daylight shadows are painted into the art.

The enemy's current animated sprite and all combat logic are unchanged.
No progression, agent stats, map data, chest, loot or portal changes.

### Castle Grounds North — second art pass and first HD enemy

The second pass uses separate generated landscape and river detail stamps,
registered to the original terrain categories. Low meadow wildflowers,
mushrooms and stone paving, wagon ruts, evergreen groves, autumn oaks,
fallen woodland debris, marsh reeds, rock formations, shallow-water lilies,
submerged stones and river eddies add distinct visual landmarks. Tall
mountain details stay on existing mountain terrain; low details do not
introduce new obstacles or alter the source travel/sight attributes.
Chest, sign, portals, bridge and original ogre patrol hexes are protected
from incidental dressing. The northern crossing is now a royal carved
stone bridge with heraldry; the southern bridge is a woodland rope-and-oak
footbridge. They occupy exactly the original crossing footprints.

The Young Ogre is the first HD enemy. Its separate 864 × 864 WebP atlas
contains four 288 × 288 idle frames and five attack frames, all registered
to the original 72 × 72 logical sprite and foot baseline. It keeps the
existing rest yoyo, attack frame count, animation rate, cooldown, sound,
patrol, attributes, physics container, and damage/experience handling.
Classic mode or any missing frame selects the original sprite. Other
enemy types continue using the original atlas. See
`scripts/render-ogre-hd.cjs` for reproducible frame assembly.

### Castle Grounds North — continuous painting / no sticker overlays

The third pass uses a single original AI-assisted landscape repaint, not
individual scenery stamps. Natural shorelines, continuous tracks, tree
canopies and woodland shadows, rock outcrops, and bridge abutments are
painted together. The source canvas is 1166 × 1349; the registered image is
resampled as one 2304 × 2664 canvas before splitting into four
1152 × 1332 WebP quadrants (2× logical dimensions). This is a cohesive
repaint, not a claim of 2× native generated detail.

`scripts/register-intro2-painting.cjs` verifies center-color alignment
against the original terrain and exports the four chunks. The current
painting passed all 35 interior road centers and all 235 non-water/road
centers; three of 88 water centers flagged for manual review are
submerged reeds visually surrounded by water. Both bridge alignments,
the source map's coastline and forest footprints were visually reviewed.
No changes to tile data, agent patrol, movement, sight or game state.

The outdoors foliage preference now produces a subtle transparent
moving-light layer masked by actual painted green canopy and original
forest terrain. It no longer displaces duplicated patches of trees,
grass or roads. This is an ambient wind/light impression rather than
individual branch deformation. Outdoor water glints have lower opacity.
Castle animation is unchanged; both outdoor preferences still work
independently and are clipped to current visible tiles.

### Castle Island (intro3) — continuous coastal repaint

Castle Island uses the same complete-map repaint and four-chunk fallback
as Grounds North, with map-specific texture keys to avoid stale texture
reuse on transitions. Its original 2340 × 1044 logical map is registered
to a 4680 × 2088 display canvas and exported as four 2340 × 1044 WebP
chunks. The generated painting's native width is 1877 pixels; the 2×
display files are resampled, not 2× native generated detail. Three existing
docks are repainted in their original locations: (6,7), (18,9), (34,8).
The cutter spawn at (34,7), treasure chest, all portal locations, dog
spawn pool, land/water travel flags, movement/sight costs, and combat
logic remain untouched.

The center-color audit verified 37 road and 310 other interior centers
plus 237 of 238 water centers. The only flagged center (2,6) is the
original shallow lily pond, visually confirmed as water. All three
dock orientations and their land/water approaches were reviewed.
Soft fog and the continuous canopy/water effects are now available on
intro3. Water effects exclude all bridge/dock terrain. A subtle wake
tracks the actual boarded cutter's recent movement, clipped to visible
water, and is disabled by the existing water effect preference.

The Dog has a separate five-frame 864 × 576 WebP atlas, four idle poses
(including the attack-ready crouch) and the existing two-frame attack
sequence. The Cutter uses a separate 200 × 140 WebP atlas and its
original 50 × 35 logical footprint. Both use the same frame names,
existing logical sprite scale, hitboxes, animation keys/rates and classic
fallback as before. HD art does not change ship boarding, disembarking,
movement speed, attack stats, cannon equipment, or saved state. Other
enemy and transport types continue using classic art unless already
remastered. See `scripts/render-island-agents-hd.cjs` and
`scripts/register-intro2-painting.cjs <painting> <output-dir> intro3`.

### Silverwood Forest (m5) — regional forest and volcanic terrain

The original 3527 × 3564 map is painted in sixteen overlapping regions,
registered to original terrain, then exported at 4409 × 4455 resolution
as camera-streamed WebP chunks and four lower-resolution fallback quadrants.
The source raster controls shoreline and lava boundaries; low-confidence
areas retain original geography, with the original long bridge especially
protected. Depth shading uses a world-wide distance-to-shore transform:
shallow shelves lighten toward turquoise while wide deep water darkens
toward blue. The gradient is a visual approximation, not new depth data,
and is baked into the art rather than adding a phone-side animation cost.

Wose sapling, elder and shaman use a 12-frame HD atlas with classic
footprint anchoring and existing combat timing. The shaman ranged frame
key is distinct from melee. Lava highlights are clipped both to visible
molten terrain and the original raster hazard and respect the fire
effect preference. No changes to map collision, visibility, portals,
equipment, ship rules or combat balance.

## New regional enemies

Dan encourages original enemies, including ambushes and mimics. Plan distinctive entrances, idle poses, attacks and death animations. In Royal Castle, new enemies must remain completely absent until the player has passed through the training maps. Preserve existing training encounters and scenery.

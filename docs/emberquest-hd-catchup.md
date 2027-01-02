# HD encounter and vessel catch-up

Follow-up to [the map acceptance audit](emberquest-hd-map-audit.md). The 15 missing distinct encounter types from the eight terrain-processed maps now have registered original HD artwork:

- Peasant, Bandit, Outlaw, Footpad, Elf Archer, Elf Fighter.
- Spider, Mutant Rat, Owl, Young Cyclop.
- Fire Wisp, Golem, Hell Hound, Mud Crawler, Myriapod.

The new enemy atlases use the classic frame dimensions at 4× density and preserve original animation IDs, rates, frame counts, delays, footprints and alpha baselines. They are built from three hand-painted key poses per type (reused/registered across longer existing sequences), with an additional sword animation sheet for the Elf Archer. Longer animations are not newly illustrated frame-by-frame; check their motion and attack cues in play. All 22 configured encounter types on the eight maps now have HD assets; seven pre-existing types remain unchanged. Other regions still need their unique encounter assets and terrain/interiors.

## Vessels

All 13 existing player-operated visual ship types now have HD registrations throughout the world, including rescue variants and the original approved Cutter art. The 12 new designs have exact original frame IDs. The icebreaker (Rhinoreme) uses an armored wedge prow, steel strakes and snowflake sail, with three original oar poses. It retains the sea-and-ice flag `tF: 17` in the main configuration and both rescue configurations. The Marauder Hideout (`final`) Lava Boat (`final_1`, ID 9901) is the lever-summoned supernatural ferry. Its dark, sail-less, heat-scorched hull carries a black-cloaked skeletal ferryman with a pole at the stern, and a clear deck for the player. Its existing travel flags, weapon and lever behavior are unchanged.

The base transport power pool is shared. Visual stature was therefore determined by the existing cannon damage tier (3, 5, 10, or 20), hull role, and existing transport scale rather than increasing stats. Small rowboats and cutters are compact; mid-tier craft are larger; frigates and galleons are more imposing. The specialized icebreaker is broad and strong without pretending to have a more powerful cannon; the lava craft is heavy and compact. The larger art is cosmetic and the same chess/physics footprint, original scale config, boarding, speed, power, health, cannon stats, inventory, travel flags, and IDs remain intact. The HD transport health indicator follows the larger silhouette. Other hostile ship agents and the flying Gryphon are intentionally outside this vessel catch-up.

![Actual relative visual scales at a common camera scale](images/hd-ship-scale-review.webp)

This is a static contact sheet using the committed sprite assets and their existing scales at a common magnification, not a screenshot. The largest galleon variant is shown; the other galleon uses its already-existing smaller scale.

## Aboard presentation

The player's full-size land avatar is replaced visually by a static, proportionate miniature on an exposed section of the HD vessel's deck, with a small brass foot marker. All 13 vessel designs have their own deck anchor and passenger scale. The passenger is a child of the ship container, inherits its movement and visibility, and has no physics body or gameplay effects. The original player container continues to control movement, camera, field of view, targeting, and collision. Existing health and power bars are moved above the transport silhouette to leave the deck clear. Disembarking restores the land avatar and original bar offsets. Saved-game boarding and rescue transport restoration use the same visual logic. Classic mode and the flying Gryphon retain their existing presentation.

![Static review of all thirteen occupied HD vessels](images/hd-boarding-review.webp)

The above is a static composition of actual registered frames, existing transport scales, and the new deck coordinates, not a live gameplay screenshot. The ferryman is decorative and is not a newly interactive character.

## Validation

- Five new WebP atlases, 108 original frame IDs, 27 new art registry entries. Each atlas is at most 2048 px per dimension; complete-frame validation and Classic fallback are retained.
- `node scripts/audit-hd-catchup.cjs` checks image metadata, actual dimensions, transparency, bounds, non-overlap, every registered animation frame, original enemy frame geometry (4×), all ship configs, classic fallback, and the icebreaker flags. Staged comparison against the previous source confirmed the agent- and transport-pool changes were only HD-art registrations.
- Original sources were generated as separated key-pose paintings; `scripts/render-catchup-hd.cjs <humanoids> <woodland> <volcanic> <ships> <elf-melee> <lava-ferry>` builds the atlas files and registry using ImageMagick 7.
- The boarding utility includes unit coverage for all 13 vessel anchors, embarking, switching ships, disembarking, and unsupported/Classic fallback. The atlas audit passed unchanged. Full Ember build, live browser boarding/transition tests and mobile memory/overlap validation remain required. The new atlases are globally preloaded consistent with the existing workflow; revisit memory if mobile testing shows a bottleneck.

No production merge, gameplay balancing, terrain edits, geocache changes, or future expansion feature work in this catch-up.

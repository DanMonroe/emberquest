# EmberQuest: post-HD world and audio ideas

Dan's December 29 design ideas. These are proposed, not approved changes to core gameplay. Preserve all original map progression during the HD overhaul.

## World atlas
Open from a world-map control alongside inventory and geocaches. Parchment-style atlas, player location, discovered regions, discovered waystones, broad objective markers and fog for unexplored regions. Do not spoil precise cache locations. The map-data edge portal definitions establish the following main-region grid, west to east:

- Highlands (m1), Scarstone Mountains (m3), Icewilde (m7), Frostwood (m10)
- Wandering Islands (m13), The Meadows (m4), Embattled Cliffs (m8), Ember Forest (m11)
- Desolate Mountains (m2), Silverwood Forest (m5), Sea of Misdirection (m9), Pirate Bay (m12)
- Island of Death (m6), immediately south of Silverwood Forest.

Royal Castle is a small inset/landmark at the Meadows–Embattled Cliffs–Silverwood junction. Its existing east edge (56,18–32) goes to the west of Embattled Cliffs, and its south edge (46–56,33) goes to northern Silverwood. Keep these physical connections. Treat Castle Grounds North (intro2) and Castle Island (intro3) as a detached tutorial inset; the current Castle Island–Meadows link is a candidate for a paired first teleport station instead. Preserve all existing cache and story requirements, reciprocal paths and return travel.

## Waystones (working name Emberstones)
Unlock with a magical item awarded at end of training (working name Emberstone Amulet); each subsequent station is activated in person. Teleport only between discovered stations, not to undiscovered caches or inside gated dungeons. A later optional rare earned item/ability may unlock advanced destinations. Preview links must not be confused with gameplay teleporting.

## Audio
The original eq_audio.json spritemap contains 23 cues. Expand the existing audio sprite rather than replacing sound plumbing. Generate original sound effects with the Sound plugin, or use appropriately licensed/recorded foley. Prioritize skeleton ground scrape and bone clatter, ghost dissolution, wood splintering, icebreaker crunch, magical travel, terrain footfalls, secret discovery and environmental ambience. Respect sound and music volume settings; avoid repetitive loops, and keep filenames/attribution/license metadata.

## Icewilde hints
Existing Rhinoreme icebreaker (transport m7_1, ID 701) begins at (39,34), just off southern dock (39,33); transport travel mask 17 = sea and ice. There is a northern dock (55,9), and igloo portal (45,5) leads to cache GC8V6XT. Cemetery and other dock also exist. Proposed optional progressive clue signs or journal entries:
- "A reinforced vessel waits at the southern harbor. Ordinary boats cannot break the pack ice."
- "The Rhinoreme's iron prow was forged for frozen waters. Look for a landing before continuing on foot."
- More precise guidance only after confirming the real playable route, including docking, sea/ice flags, and ship retrieval/rescue behavior. Static tile connectivity alone does not establish that the boat can reach the northern landing. Do not change travel flags or expose cache coordinates to ordinary players as a shortcut.

## Encounter ideas from the scenery review

- Scarstone mines — Test the two Crystal Guardians in the draft. For a later gameplay pass consider cold slow, temporary crystal obstacles with escape checks and Shardbreaker, Prism Bow or Crystal Heart rewards.
- Frostwood — Four keeps at (35,37), (34,38), (35,38), (33,39) use weapon 5101. Two sit on water. Use existing bodies for the giant transformation. The single desert keep at (17,22) on m2 is a possible sandstone variant.
- Silverwood — Use the existing wose elder or golem to wake a root-covered boulder. Keep forest visibility unchanged.
- Embattled Cliffs — A weathered cliff face could unfold into the existing young cyclops and hurl scree.
- Pirate Bay — Consider a wreck of broken spars and canvas reassembling into an existing ghost ship. Keep dock lanes clear.
- Lost Pyramid — A carved sun guardian could wake beside the existing sunfollowers. Keep the stair and treasure approaches clear.

These are visual candidates for review. No changes to ordinary spawn pools or equipment.

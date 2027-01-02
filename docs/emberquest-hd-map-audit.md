# EmberQuest HD — Artwork and linked-map acceptance audit

## Terrain coverage on December 31

**29 of 31** registered maps have HD terrain. All 28 maps reachable through the Royal Castle portal network have HD layers. The Arena is the additional HD map. Its 1368 × 1548 meadow retains all 572 walkable tiles, including the shallow pools and inscribed ring. The original lich patrol runs from (4,3) to (8,5).

The Play button opens the play route. A fresh game defaults to Royal Castle. The map IDs `intro` and `play` each lead to `intro2`, with no incoming map links found in the pinned data. Both remain classic for compatibility. The Arena has no portal connections. Direct map overrides can load these three scenes. Coverage here means registered artwork, with visual acceptance still pending.

## Original audit on December 29

Audited 2026-12-29 against game commit `a0c9eb611ae416f64bf5ea657b6990f50c884f38` on `feature/emberquest-hd`, draft PR #42. Map data was read at the exact locked dependency commit `2ae7f945878d1411c226eeaec87059aed78927d5`. This is a static audit of committed source, frame metadata and selected images; it is **not** an in-game visual or device acceptance test. Production, gameplay, map data and assets were not changed by this audit.

### Historical results

- 31 maps supported by MapService, 2,151 portal tiles. The existing portal audit ran against these pinned sources: no missing destination tiles, no impassable arrival warnings, no return-path warnings, no cabin chest or fixture/exit errors.
- 8 maps have registered HD terrain/interior art, including 2 cabins. All their linked interiors are accounted for. 23 other supported map IDs have no registered HD map layers (including legacy/test scenes).
- 22 distinct configured encounter types across the eight HD maps. Seven have registered HD art with the required animation frame names present in committed atlas metadata; 15 still use Classic. Peasant is included as an encountered NPC/agent, not presumed hostile. Across supported maps with the current array-format spawners and unique agents, 96 distinct encounter keys are referenced.
- Both cabin exterior images were inspected in their high-resolution regional chunks and depict a cabin near the actual entrance hex. Both interior image assets were visually inspected. Live entry, return, fog, and collision checks remain outstanding.
- Castle artwork consists of registered local patches, not a claim that all its pixels have been fully repainted. Outdoor m4/m5/m8 each have sixteen region chunks and four fallback quadrants. Intro2 and intro3 each have four quadrants.

## December 29 priorities for the first eight maps

| Map | HD map artwork | HD encounters | Classic encounters still needing HD | Linked miniature maps / related interior |
| --- | --- | --- | --- | --- |
| Royal Castle (`castle`) | HD patches | — | Peasant | No separate mini-map; links to Grounds North, Embattled Cliffs, Silverwood Forest |
| Castle Grounds North (`intro2`) | HD quadrants | Young Ogre | — | Royal Castle (HD patches) |
| Castle Island (`intro3`) | HD quadrants | Dog | — | No separate mini-map |
| The Meadows (`m4`) | HD regional + fallback | Bear, Dog, Rabbit, Wose Sapling | Bandit, Footpad, Outlaw, Spider | Meadow Cabin (HD) |
| Meadow Cabin (`m4-cabin`) | HD interior | — | Peasant | Return to The Meadows |
| Silverwood Forest (`m5`) | HD regional + fallback | Bear, Dog, Rabbit, Wose Elder, Wose Sapling, Wose Shaman | Fire Wisp, Golem, Hell Hound, Mud Crawler, Myriapod, Spider | Royal Castle (HD patches; shared boundary) |
| Embattled Cliffs (`m8`) | HD regional + fallback | Bear, Rabbit | Elf Archer, Elf Fighter, Mutant Rat, Owl, Young Cyclop | Hilltop Cabin (HD); Royal Castle (HD patches; shared boundary) |
| Hilltop Cabin (`m8-cabin`) | HD interior | — | Elf Fighter | Return to Embattled Cliffs |

### Missing shared encounter assets — 15

Peasant, Bandit, Footpad, Outlaw, Spider, Fire Wisp, Golem, Hell Hound, Mud Crawler, Myriapod, Elf Archer, Elf Fighter, Mutant Rat, Owl, Young Cyclop.

Make one canonical HD asset per encounter type and reuse it globally. Retain idle/rest, attack, ranged, death frames as applicable, exact original frame identifiers and logical footprint, scale, baseline, timing and classic fallback. Bear currently has the same one-frame rest and attack sequence as Classic, not additional animation. Verify animation rendering in actual play before signing off.

### Additional art gaps

- Castle Grounds North: five `s_1`–`s_5` transport configurations share the original boat sprite. Silverwood Forest: `m5_1` sailboat and `m5_2` corvette still use Classic. The Castle Island cutter has registered HD art. Check any saved/boarded or rescue transports when testing map transitions.
- Silverwood's separate barren signpost sprite and Castle's gameplay brazier need an explicit sprite/fallback review alongside shared signs, doors, item icons and chests.
- Embattled Cliffs: the inspected cabin-region chunk includes some joined ridgelines, but also repeated small individual peaks and visible alignment/blending artifacts. Revisit clustered mountain imagery rather than treating each hex as a separate peak. Preserve cabin location, passes, waterways, travel/sight flags, and original map geometry.
- Revisit previous waters for consistency with Silverwood's shallow turquoise to darker/deeper blue treatment. Do not imply new depth mechanics.

## Linked interiors with December 31 terrain status

The table groups nested and ordinary interior entrances. Castle boundary links are also included. The audit's abstract land/sea return reachability was true for all 16 reported directed interior links. It is not a playthrough of gated requirements, transport procedures, or dynamic puzzle state.

| From | To | Entrance tiles | To-map artwork | Abstract return route |
| --- | --- | ---: | --- | --- |
| m2 | m2_pyramid | 1 | HD interior | Pass |
| m3 | m3-hut | 1 | HD interior | Pass |
| m3 | cave1 | 1 | HD interior | Pass |
| m3-hut | m3-hut-cave | 1 | HD interior | Pass |
| m3-hut-cave | m3-hut | 1 | HD interior | Pass |
| m4 | m4-cabin | 1 | HD interior | Pass |
| m5 | castle | 12 | HD patches | Pass |
| m6 | final | 1 | HD interior | Pass |
| m7 | igloo | 1 | HD interior | Pass |
| m7 | cemetery | 1 | HD interior | Pass |
| m8 | m8-cabin | 1 | HD interior | Pass |
| m8 | castle | 14 | HD patches | Pass |
| m9 | m9-castle | 1 | HD interior | Pass |
| m10 | smallcabin | 1 | HD interior | Pass |
| m10 | icecave | 1 | HD interior | Pass |
| intro2 | castle | 1 | HD patches | Pass |

Ten separate mini-map destinations still lack registered HD interiors: Lost Pyramid, Chilly Cabin, its nested Secret Cave, Cave of Arrrrgh, Marauder Hideout, Igloo, Hill Cemetery, Submariner, Tight Quarters and the ice cave. Chilly Cabin and Secret Cave are separate destinations; both HD cabins are already processed. Plan nested interiors before their parent region receives acceptance.

## World inventory (all supported map IDs)

Terrain status was refreshed on December 31. Enemy counts and classic keys retain the December 29 snapshot. The following lists all configured destinations and encounter counts; normal region-boundary portals are included in the destinations. The `play` scene uses an old non-array spawner schema; its declared spider/ogre pool is not counted as a current array-format encounter. It warrants legacy QA only if used.

| Map ID | Display name | HD terrain status | Portal tiles | Destination map IDs (tile counts) | HD encounters / configured | Remaining Classic keys |
| --- | --- | --- | ---: | --- | ---: | --- |
| final | Marauder Hideout | HD interior | 2 | m6 (2) | 0/17 | armored-myriapod, blasphemists, bloodbat, chaos-hero, elemental-fireghost, elemental-firewisp, fireslicer, flappers, general, goblin-impaler, hellhound, lesser-demon, red-salamander, shaman, siegetrooper, winged-demon, wyvern-black |
| cave1 | Cave of Arrrrgh | HD interior | 1 | m3 (1) | 0/5 | armored-myriapod, bat, ghast, myriapod, spider |
| castle | Royal Castle | HD patches | 27 | intro2 (1), m8 (15), m5 (11) | 0/1 | humanoid_peasant |
| cemetery | Hill Cemetery | HD interior | 2 | m7 (2) | 0/3 | ghost, skeleton, zombie-wose |
| icecave | Do you want to build a Yeti? | HD interior | 3 | m10 (3) | 0/3 | electric-myriapod, icecrab, yeti |
| igloo | Igloo | HD interior | 1 | m7 (1) | 0/0 | — |
| m1 | The Highlands | HD world terrain | 115 | m3 (50), m13 (65) | 2/19 | ancientcyclop, dwarf-fighter, dwarf-heavywarrior, dwarf-lord, dwarf-warrior, elemental-golem, elemental-wave, giant-mudcrawler, goblin-rocrider, great-owl, mudcrawler, piranha, seaserpent, white-rabbit, yeti, young-cuttlefish, young-piranha |
| m2 | Desolate Mountains | HD world terrain | 116 | m13 (65), m5 (50), m2_pyramid (1) | 0/10 | camelmaster, camelrider, desert_keep, dustdevil, elemental-genie, sand-scuttler, scorpion, scorpling, summoner, tentacle |
| m2_pyramid | Lost Pyramid | HD interior | 2 | m2 (2) | 0/5 | fireslicer, sand-scuttler, scorpion, summoner, sunfollower |
| m3 | Scarstone Mountains | HD world terrain | 166 | m1 (50), m7 (50), m3-hut (1), cave1 (1), m4 (64) | 2/14 | direwolf, elemental-wave, giant-piranha, great-owl, humanoid_bandit, humanoid_outlaw, icecrab, owl, piranha, white-rabbit, young-cuttlefish, young-piranha |
| m3-hut | Chilly Cabin | HD interior | 3 | m3 (2), m3-hut-cave (1) | 0/6 | dwarf-fighter, dwarf-guard, dwarf-heavywarrior, dwarf-lord, dwarf-runesmith, dwarf-warrior |
| m3-hut-cave | Secret Cave | HD interior | 1 | m3-hut (1) | 0/1 | bat |
| m4 | The Meadows | HD regional + fallback | 229 | m13 (50), m3 (64), m8 (42), m4-cabin (1), intro3 (8), m5 (64) | 4/8 | humanoid_bandit, humanoid_footpad, humanoid_outlaw, spider |
| m4-cabin | Meadow Cabin | HD interior | 2 | m4 (2) | 0/1 | humanoid_peasant |
| m5 | Silverwood Forest | HD regional + fallback | 219 | m2 (50), m4 (44), castle (12), m9 (49), m6 (64) | 6/12 | elemental-firewisp, elemental-golem, hellhound, mudcrawler, myriapod, spider |
| m6 | Island of Death | HD world terrain | 67 | m5 (66), final (1) | 0/11 | armored-myriapod, elemental-fireghost, elemental-firewisp, elemental-golem, giant-mudcrawler, hellhound, mudcrawler, myriapod, red-salamander, wyvern-black, wyvern-green |
| m7 | Icewilde | HD world terrain | 166 | m3 (50), m10 (50), igloo (1), cemetery (1), m8 (64) | 2/17 | boulder-lobber, direwolf, elemental-wave, giant-piranha, great-owl, icecrab, kraken, owl, piranha, skeleton, warmonger, white-rabbit, yeti, young-cuttlefish, young-piranha |
| m8 | Embattled Cliffs | HD regional + fallback | 229 | m4 (36), m7 (64), m11 (50), m8-cabin (1), castle (14), m9 (64) | 2/7 | elf-archer, elf-fighter, mutant-rat, owl, youngcyclop |
| m8-cabin | Hilltop Cabin | HD interior | 1 | m8 (1) | 0/1 | elf-fighter |
| m9 | Sea of Misdirection | HD world terrain | 165 | m5 (50), m8 (64), m12 (50), m9-castle (1) | 3/13 | elemental-wave, giant-piranha, kraken, merfolk-fighter, merfolk-siren, piranha, spider, whirlpool, whirlpoolinner, young-piranha |
| m9-castle | Submariner | HD interior | 1 | m9 (1) | 0/3 | elemental-wave, merfolk-fighter, merfolk-siren |
| m10 | Frostwood | HD world terrain | 117 | m7 (50), smallcabin (1), icecave (1), m11 (65) | 2/12 | ancientcyclop, direwolf, goblin-impaler, goblin-rider, goliath, great-owl, keep, owl, white-rabbit, youngcyclop |
| m11 | Ember Forest | HD world terrain | 180 | m8 (50), m10 (65), m12 (65) | 3/9 | elemental-vine-beast, elf-archer, elf-fighter, eyestalk, seaserpent, young-eyestalk |
| m12 | Pirate Bay | HD world terrain | 115 | m9 (50), m11 (65) | 3/20 | elemental-wave, fencer, ghast, ghost-ship, giant-mudcrawler, giant-piranha, green-salamander, humanoid_bandit, humanoid_footpad, humanoid_outlaw, hydra-green, mudcrawler, piranha, saurian-warrior, spider, young-cuttlefish, young-piranha |
| m13 | Wandering Islands | HD world terrain | 184 | m1 (65), m4 (50), m13 (4), m2 (65) | 0/11 | armored-myriapod, black-salamander, crab, elemental-wave, green-salamander, mudcrawler, piranha, scorpion, scorpling, young-cuttlefish, young-piranha |
| smallcabin | Tight Quarters | HD interior | 2 | m10 (2) | 0/0 | — |
| arena | Arena | HD meadow | 0 | — | 0/1 | lich |
| intro | intro | Classic (legacy) | 3 | intro2 (3) | 0/0 | — |
| intro2 | Castle Grounds North | HD quadrants | 7 | intro3 (6), castle (1) | 1/1 | — |
| intro3 | Castle Island | HD quadrants | 22 | m4 (13), intro2 (9) | 1/1 | — |
| play | play | Classic (legacy) | 3 | intro2 (3) | 0/0 | — |

## Map acceptance checklist (apply retroactively)

A map is not HD-complete just because terrain art is present. A region may be marked **art installed**, **static data validated**, or **runtime accepted** separately. Do not mark runtime accepted from a source-only audit.

- [ ] Source-driven continuous terrain and correct alignment, readable costs, sight blockers, and collision.
- [ ] Connected terrain formations: trees form varied forests; mountain clusters form coherent massifs, ridges, peaks, foothills and valleys, retaining real passes.
- [ ] Natural water transitions and visual depth shading: turquoise shallows, darker deep water; piers, bridges, and hazards remain registered.
- [ ] Exterior doors, cabins, caves, tombs, pyramids and other entrance landmarks are identifiable at original portal locations.
- [ ] Follow every mini-map link, recursively inventory nested interiors and maintain distinct entrance/return rules; HD interior art and fixtures.
- [ ] Every possible regular-spawn and unique encounter type has shared, fully registered original HD sprite art and all expected animation frames.
- [ ] Transports, interactive chests, signs, switches, doors, furniture, hazards, and other special sprites are consistent with interior/exterior art and gameplay state.
- [ ] Re-run static portal and reachability audit; check original movement flags/costs, sight costs, collision and access to all geocaches.
- [ ] Test all entrance/exit paths in normal gameplay, including gates, equipment and transport requirements, with fog and Classic/HD fallback.
- [ ] Play-test encounters, attacks, animations, camera, effects and map transitions on desktop and mobile. Inspect seams, blocked paths and texture budgets.
- [ ] Present full regional map and relevant linked interior images for Dan's review.

### Recommended next work

1. Complete the 15 missing encounter assets in the eight installed HD maps, sharing the spider, peasant and elf fighter assets across applicable maps.
2. Finish transport variants and review other interactive artwork; visually revisit the mountainous Embattled Cliffs chunks.
3. Run and record actual game/device walkthroughs for the eight maps and each interior return. Fix any alignment or collision issue without changing the original terrain mechanics.
4. Continue with adjacent world regions, processing every linked mini-map and encountered agent as part of that region's art scope. Keep future gameplay expansions separate.

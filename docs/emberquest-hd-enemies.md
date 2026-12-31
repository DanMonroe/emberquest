# EmberQuest HD enemy inventory

Run `node scripts/enemy-inventory.cjs > enemy-inventory.json` after installing dependencies. This static audit checks spawn pools, unique encounters and transport definitions against the registry and atlas metadata. Review visual quality separately.

All 97 actor keys referenced by standard maps and all 38 transport configurations have HD mappings. The three gryphon configurations share a rest frame and eight flight frames. Ghost Ship is in Pirate Bay. The pirate galleon spawns at (8,23) in the same group as the seven Ghost Ship locations.

## Map roster

| ID | Map | HD keys | Classic keys |
| --- | --- | --- | --- |
| final | Marauder Hideout | armored-myriapod, blasphemists, bloodbat, chaos-hero, elemental-fireghost, elemental-firewisp, fireslicer, flappers, general, goblin-impaler, hellhound, lesser-demon, red-salamander, shaman, siegetrooper, winged-demon, wyvern-black | — |
| cave1 | Cave of Arrrrgh | armored-myriapod, bat, ghast, myriapod, spider | — |
| castle | Royal Castle | humanoid_peasant | — |
| cemetery | Hill Cemetery | ghost, skeleton, zombie-wose | — |
| icecave | Do you want to build a Yeti? | electric-myriapod, icecrab, yeti | — |
| igloo | Igloo | — | — |
| m1 | The Highlands | ancientcyclop, bear, dwarf-fighter, dwarf-heavywarrior, dwarf-lord, dwarf-warrior, elemental-golem, elemental-wave, giant-mudcrawler, goblin-rocrider, great-owl, mudcrawler, piranha, rabbit, seaserpent, white-rabbit, yeti, young-cuttlefish, young-piranha | — |
| m2 | Desolate Mountains | camelmaster, camelrider, desert_keep, dustdevil, elemental-genie, sand-scuttler, scorpion, scorpling, summoner, tentacle | — |
| m2_pyramid | Lost Pyramid | fireslicer, sand-scuttler, scorpion, summoner, sunfollower | — |
| m3 | Scarstone Mountains | bear, direwolf, elemental-wave, giant-piranha, great-owl, humanoid_bandit, humanoid_outlaw, icecrab, owl, piranha, rabbit, white-rabbit, young-cuttlefish, young-piranha | — |
| m3-hut | Chilly Cabin | dwarf-fighter, dwarf-guard, dwarf-heavywarrior, dwarf-lord, dwarf-runesmith, dwarf-warrior | — |
| m3-hut-cave | Secret Cave | bat | — |
| m4 | The Meadows | bear, dog, humanoid_bandit, humanoid_footpad, humanoid_outlaw, rabbit, spider, wose-sapling | — |
| m4-cabin | Meadow Cabin | humanoid_peasant | — |
| m5 | Silverwood Forest | bear, dog, elemental-firewisp, elemental-golem, hellhound, mudcrawler, myriapod, rabbit, spider, wose-elder, wose-sapling, wose-shaman | — |
| m6 | Island of Death | armored-myriapod, elemental-fireghost, elemental-firewisp, elemental-golem, giant-mudcrawler, hellhound, mudcrawler, myriapod, red-salamander, wyvern-black, wyvern-green | — |
| m7 | Icewilde | bear, boulder-lobber, direwolf, elemental-wave, giant-piranha, great-owl, icecrab, kraken, owl, piranha, rabbit, skeleton, warmonger, white-rabbit, yeti, young-cuttlefish, young-piranha | — |
| m8 | Embattled Cliffs | bear, elf-archer, elf-fighter, mutant-rat, owl, rabbit, youngcyclop | — |
| m8-cabin | Hilltop Cabin | elf-fighter | — |
| m9 | Sea of Misdirection | bear, dog, elemental-wave, giant-piranha, kraken, merfolk-fighter, merfolk-siren, piranha, rabbit, spider, whirlpool, whirlpoolinner, young-piranha | — |
| m9-castle | Submariner | elemental-wave, merfolk-fighter, merfolk-siren | — |
| m10 | Frostwood | ancientcyclop, bear, direwolf, goblin-impaler, goblin-rider, goliath, great-owl, keep, owl, rabbit, white-rabbit, youngcyclop | — |
| m11 | Ember Forest | elemental-vine-beast, elf-archer, elf-fighter, eyestalk, seaserpent, wose-elder, wose-sapling, wose-shaman, young-eyestalk | — |
| m12 | Pirate Bay | bear, dog, elemental-wave, fencer, ghast, ghost-ship, giant-mudcrawler, giant-piranha, green-salamander, humanoid_bandit, humanoid_footpad, humanoid_outlaw, hydra-green, mudcrawler, piranha, pirate, rabbit, saurian-warrior, spider, young-cuttlefish, young-piranha | — |
| m13 | Wandering Islands | armored-myriapod, black-salamander, crab, elemental-wave, green-salamander, mudcrawler, piranha, scorpion, scorpling, young-cuttlefish, young-piranha | — |
| smallcabin | Tight Quarters | — | — |
| arena | Arena | lich | — |
| intro | intro | — | — |
| intro2 | Castle Grounds North | young-ogre | — |
| intro3 | Castle Island | dog | — |
| play | play | spider, young-ogre | — |

The legacy play fixture uses an object instead of the expected array. Its entries are excluded from the standard map count. Counts include hazards and structures.

## Classic keys outside standard spawns

dreadbat, lieutenant, horseman, wizard, hydra-black, weasadillo, shadow, wraith, blue-salamander.

## December 31 motion audit

At acec1da5 the inventory passed 97 active actor keys and 38 transport configurations across 31 map definitions. The 24 HD atlases inspected contained 541 frame rectangles within image bounds. There were 97 repeated alpha masks within individual atlases. Matching silhouettes can include color changes or held poses. Revisit the spider's repeated attack poses in a future animation pass. The final Fire Ghost death frame retains 8% peak opacity by design.

The bear, crab, ice crab, pirate galleon, dust devil and two keeps had only single-frame configured sequences. Supplemental bear and crab sheets now contain six poses each in row-major order (idle pair, strike pair, defeat pair). The original atlases and single-frame definitions remain the fallback. The ice crab, ships and dust devil receive arrival effects. Ship sinking, keep rubble, sand dispersal and the Fire Ghost fade run on detached visual objects. Ice crab attacks, continuous ship and vortex motion, and keep attacks are still candidates for extra drawn frames.

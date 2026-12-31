# EmberQuest HD enemy inventory

Run `node scripts/enemy-inventory.cjs > enemy-inventory.json` at the project root after installing dependencies. The JSON includes spawn coordinates and animation counts. This snapshot covers the agent pool and unique encounters at 3131039a. Map data is pinned at 2ae7f945.

The 30 standard map definitions reference 96 agent keys. Of these, 63 have HD mappings with matching atlas frame names and 33 use classic artwork. The totals include actors with passive roles, structures and hazards. They exclude player transports, scenery and the legacy play fixture. Visual review and gameplay verification are separate.

## Shared upgrade queue

Start with the 12 shared keys. Updating those once covers 25 of the 46 remaining map appearances.

| Classic key | Maps | Map count |
| --- | --- | ---: |
| scorpion | m2, m2_pyramid, m13 | 3 |
| ancientcyclop | m1, m10 | 2 |
| bat | cave1, m3-hut-cave | 2 |
| dwarf-fighter | m1, m3-hut | 2 |
| dwarf-heavywarrior | m1, m3-hut | 2 |
| dwarf-lord | m1, m3-hut | 2 |
| dwarf-warrior | m1, m3-hut | 2 |
| ghast | cave1, m12 | 2 |
| green-salamander | m12, m13 | 2 |
| sand-scuttler | m2, m2_pyramid | 2 |
| scorpling | m2, m13 | 2 |
| summoner | m2, m2_pyramid | 2 |
| black-salamander | m13 | 1 |
| camelmaster | m2 | 1 |
| camelrider | m2 | 1 |
| crab | m13 | 1 |
| desert_keep | m2 | 1 |
| dustdevil | m2 | 1 |
| dwarf-guard | m3-hut | 1 |
| dwarf-runesmith | m3-hut | 1 |
| electric-myriapod | icecave | 1 |
| elemental-genie | m2 | 1 |
| fencer | m12 | 1 |
| ghost-ship | m12 | 1 |
| goblin-rider | m10 | 1 |
| goblin-rocrider | m1 | 1 |
| goliath | m10 | 1 |
| hydra-green | m12 | 1 |
| keep | m10 | 1 |
| lich | arena | 1 |
| saurian-warrior | m12 | 1 |
| sunfollower | m2_pyramid | 1 |
| tentacle | m2 | 1 |

## Map coverage

| ID | Map | HD keys | Classic keys |
| --- | --- | --- | --- |
| final | Marauder Hideout | armored-myriapod, blasphemists, bloodbat, chaos-hero, elemental-fireghost, elemental-firewisp, fireslicer, flappers, general, goblin-impaler, hellhound, lesser-demon, red-salamander, shaman, siegetrooper, winged-demon, wyvern-black | — |
| cave1 | Cave of Arrrrgh | armored-myriapod, myriapod, spider | bat, ghast |
| castle | Royal Castle | humanoid_peasant | — |
| cemetery | Hill Cemetery | ghost, skeleton, zombie-wose | — |
| icecave | Do you want to build a Yeti? | icecrab, yeti | electric-myriapod |
| igloo | Igloo | — | — |
| m1 | The Highlands | bear, elemental-golem, elemental-wave, giant-mudcrawler, great-owl, mudcrawler, piranha, rabbit, seaserpent, white-rabbit, yeti, young-cuttlefish, young-piranha | ancientcyclop, dwarf-fighter, dwarf-heavywarrior, dwarf-lord, dwarf-warrior, goblin-rocrider |
| m2 | Desolate Mountains | — | camelmaster, camelrider, desert_keep, dustdevil, elemental-genie, sand-scuttler, scorpion, scorpling, summoner, tentacle |
| m2_pyramid | Lost Pyramid | fireslicer | sand-scuttler, scorpion, summoner, sunfollower |
| m3 | Scarstone Mountains | bear, direwolf, elemental-wave, giant-piranha, great-owl, humanoid_bandit, humanoid_outlaw, icecrab, owl, piranha, rabbit, white-rabbit, young-cuttlefish, young-piranha | — |
| m3-hut | Chilly Cabin | — | dwarf-fighter, dwarf-guard, dwarf-heavywarrior, dwarf-lord, dwarf-runesmith, dwarf-warrior |
| m3-hut-cave | Secret Cave | — | bat |
| m4 | The Meadows | bear, dog, humanoid_bandit, humanoid_footpad, humanoid_outlaw, rabbit, spider, wose-sapling | — |
| m4-cabin | Meadow Cabin | humanoid_peasant | — |
| m5 | Silverwood Forest | bear, dog, elemental-firewisp, elemental-golem, hellhound, mudcrawler, myriapod, rabbit, spider, wose-elder, wose-sapling, wose-shaman | — |
| m6 | Island of Death | armored-myriapod, elemental-fireghost, elemental-firewisp, elemental-golem, giant-mudcrawler, hellhound, mudcrawler, myriapod, red-salamander, wyvern-black, wyvern-green | — |
| m7 | Icewilde | bear, boulder-lobber, direwolf, elemental-wave, giant-piranha, great-owl, icecrab, kraken, owl, piranha, rabbit, skeleton, warmonger, white-rabbit, yeti, young-cuttlefish, young-piranha | — |
| m8 | Embattled Cliffs | bear, elf-archer, elf-fighter, mutant-rat, owl, rabbit, youngcyclop | — |
| m8-cabin | Hilltop Cabin | elf-fighter | — |
| m9 | Sea of Misdirection | bear, dog, elemental-wave, giant-piranha, kraken, merfolk-fighter, merfolk-siren, piranha, rabbit, spider, whirlpool, whirlpoolinner, young-piranha | — |
| m9-castle | Submariner | elemental-wave, merfolk-fighter, merfolk-siren | — |
| m10 | Frostwood | bear, direwolf, goblin-impaler, great-owl, owl, rabbit, white-rabbit, youngcyclop | ancientcyclop, goblin-rider, goliath, keep |
| m11 | Ember Forest | elemental-vine-beast, elf-archer, elf-fighter, eyestalk, seaserpent, wose-elder, wose-sapling, wose-shaman, young-eyestalk | — |
| m12 | Pirate Bay | bear, dog, elemental-wave, giant-mudcrawler, giant-piranha, humanoid_bandit, humanoid_footpad, humanoid_outlaw, mudcrawler, piranha, rabbit, spider, young-cuttlefish, young-piranha | fencer, ghast, ghost-ship, green-salamander, hydra-green, saurian-warrior |
| m13 | Wandering Islands | armored-myriapod, elemental-wave, mudcrawler, piranha, young-cuttlefish, young-piranha | black-salamander, crab, green-salamander, scorpion, scorpling |
| smallcabin | Tight Quarters | — | — |
| arena | Arena | — | lich |
| intro | intro | — | — |
| intro2 | Castle Grounds North | young-ogre | — |
| intro3 | Castle Island | dog | — |
| play | play | spider, young-ogre | — |

The play fixture has an object instead of the agent group array expected by the spawner. Its entries are listed only for reference.

## Registry keys without a standard map reference

pirate, dreadbat, lieutenant, horseman, wizard, hydra-black, weasadillo, shadow, wraith, blue-salamander. Check for other uses before making changes.

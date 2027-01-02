# EmberQuest HD — continuation handoff

This is the living context for a new chat or coding session. Read it and the current branch before making changes. Update it with new approvals and implementation decisions. Dan owns the original game and art direction.

## CHAD — Continue, Handoff, Act, Document

“CHAD”, “Chad” or “EQ CHAD” resumes EmberQuest HD. A topic such as “CHAD docks” changes the focus. A status request alone calls for a status report. Dan’s newest directions take precedence.

1. **Continue** in [DanMonroe/emberquest](https://github.com/DanMonroe/emberquest), branch `feature/emberquest-hd`, [PR #42](https://github.com/DanMonroe/emberquest/pull/42). Check the live head, PR state, current checkpoint and any local changes. If this branch or PR has moved, reconcile newer commits and pending work before editing. Never discard unrelated changes.
2. **Handoff** by reading this top section first, then only the relevant detailed sections. Treat older “next” notes as historical where superseded. Check the last deployment and unresolved tests. Avoid rerunning completed work. If a previous push was interrupted, check the remote diff before retrying.
3. **Act** on the next unfinished step. Keep working through implementation, tests, push and preview verification without pausing for routine approval. Give concise progress updates and useful visual samples. Continue independent work if blocked. Ask only for a real missing decision, access or permission. Respect pauses and scope changes.
4. **Document** by pushing an In progress checkpoint before implementation starts and replacing the checkpoint below at each meaningful milestone. Include it in the same commit as the work. Save changed decisions and priorities early, especially before expensive generation or long tests. Push coherent partial work with clear WIP labels and keep incomplete features isolated. Never rely on a final warning before a usage cutoff.

Keep the checkpoint short. Record goal, completed work, evidence, pending verification, blockers, durable asset locations and the next concrete action. Link longer notes below. Use the actual branch head for the current revision. Mark deployment pending until verified and record outcomes in the next checkpoint. Keep this checkpoint current through verification. Close outstanding deployment and test notes before ending a batch. Avoid repeating status commits for documentation-only updates. Before a planned pause, push any outstanding notes and report what remains local or unavailable.

## Current checkpoint • January 2, 2027




- **Verified — gem and distinct equipment**. PR #42 playable eb6f3239. [Funded inventory](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&gear=try&vision=try). Nine new WebPs under public/hd-armory. Verified all nine against GitHub. HD sapphire in HUD and prices, iron helmet and cuirass over shared body, three glove styles and three footwear styles in standing inventory. Classic fallback tested in code. Map animation unchanged. All 12 scripts passed, then Journal, fitting and map rerun after helmet and boot alignment. Verified live at 832 × 376 with 99,999 gems and enlarged Simple Sword, Iron Breastplate, Iron Helmet, Reinforced Boots and Tailored Gloves. Dan plans desktop checks later. Next suggested pass is six-direction avatar movement.

- **Verified — inventory fittings**. Playable a6d2d3c8 on PR #42. [Funded fitting tour](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&gear=try&vision=try) and [phone check](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/hd-armory/phone-check.html). All 80 equippable items have inventory-specific rendering from existing art, including 11 distinct melee grips, slung ranged gear, smaller hats, front shoulders and back drapes. Some armor, gloves and boots share painted bases. Selecting equipped gear shows Without. Tap portraits for detail. Map and Classic unchanged. All 12 local scripts passed including 960 combinations. Reran affected Journal and fitting checks after fixes. Live preview verified purchase, equip and unequip during development. Fixed torso repainting over sword in 02df6b79. Final deploy verified four consecutive enlargements at 832 × 376 including sword, axe, equipped portrait and axe with Phoenix Mantle, pendant and Magic Hat. Automated catalog coverage is broader than visual sampling. Dan plans desktop checks later. Next address feedback on individual fits and consider HD currency gem.

- **Verified — compact inventory and normal combat**. Playable 0948496e deployed on PR #42. [Landscape check](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/hd-armory/phone-check.html) verified Stats at 667 × 320, 832 × 376 and 932 × 430, boots visible, portraits clear of seal. Press Continue after resizing. Browser viewport checks only. [Normal battle](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&review=normal) on 3327da90 showed Walking Bastion, SW movement, damage and misses. Final change CSS only. Pursuit respects aggression and enemy range beyond melee, hit rolls 1–100, combined elemental resistance. All 12 local scripts (scripts/test-*.cjs, test-armory.cjs, check.cjs) passed before CSS polish. 10,000-roll sweeps checked drop frequencies. No rare drop witnessed live. +4 cap unchanged.

- **Inventory art audit**. 60 original icon-bearing entries use 58 verified HD WebPs (gate keys share key art, Marauder Report and World Map Sketch share scroll art). 26 added gear icons. Avatar layers remain shared. HUD and shop still use base public/images/gem.png (matching blob a29f074c). Suggested next art step is an HD gem at both sizes with Classic preserved, pending direction.

- **Verified — vision preview checks**. Playable changes in fccf19a3 deployed on PR #42. In Inventory → Stats the equipped Captain’s Spyglass showed 7 hexes aboard the ship. Moonstone Pendant showed 6 at night, 3 by day, 3 on Local during daytime, then 6 at night. Both links had fog on and 99,999 gems. Standing checkpoint rule in AGENTS.md added in b37ba22b. Next check compact phone layout and normal combat drop balance. Start with a pushed In progress entry before changing code.

- **Vision tours** — [Ship with Spyglass](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9&x=54&y=20&spawnpreview=whirlpool&avatar=hd&gear=try&vision=try&kit=spyglass) and [Moonstone at night](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&gear=try&vision=try&kit=moon). Only temporary vision tours expose Day, Night and Local under Inventory → Stats. These affect equipment and nighttime loot eligibility, without changing device time or lighting. Normal combat is required for drops, and borrowed items will not drop again. Dan explicitly requests an always-current handoff. New scripts/test-vision-tour.cjs and all shared suites passed once.

- **Vision** — [Fog on, all equipment](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&gear=try&vision=try) and [ship](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9&x=54&y=20&spawnpreview=whirlpool&avatar=hd&gear=try&vision=try). Dan approved +4 over base for now, tune MAX_VISION_BONUS in app/utils/vision.js. Base 3, max 7 open hexes. Six drops IDs 16001–16006, four in Other and two in Cloaks. Inventory Stats shows active range. Day/night uses local 6 am/pm. Oracle only reveals hidden agents inside normal sight lines. Darkness costs one hex for +5 melee and 15 points evasion. New scripts/test-vision.cjs and shared checks passed. c32b3461 deployed and verified live at 3 base, 2 cursed and 7 capped with True sight. Phone and battle balance still pending.

- **Jewelry and rewards** — [Full fitting tour](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&gear=try) borrows 16 items in Inventory → Other and all ten cloaks. [Reward test](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&review=normal) starts without borrowed items. Use equipped to see actual gear. Six regional drops at 1–4%, rarity labels and frames, animated ring/weapon and necklace/armor glows, same-slot comparisons and six guaranteed first eligible guardian trophies. IDs 15001–15012 in app/utils/relics.js, art in public/hd-armory/relic*.webp. No rewards in visual review combat. New scripts/test-relics.cjs and combined regression pass succeeded. e1a629ac verified live with Cinder Signet equipped and Rime Band comparison.

- **Preview shopping** — Dan wants direct preview links to allow every shop purchase. Preserve this for future previews. PR #42 map tours fund at least 99,999 gems or the total catalog cost and waive shop level requirements. Leave combat XP, purchase confirmation, drop-only rules and normal saves alone. Use the fitting link below to borrow every cloak too. New scripts/test-preview-shop.cjs and shared checks passed once. 6e1a3672 verified live with level one Katana purchase.

- **Cloaks** — [Temporary fitting tour](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd&cloaks=try) lends all eight and starts in Use equipped mode. Open Inventory → Cloaks. Regular saves use slot 10, IDs 14001–14008, Phoenix cooldown in player attributes. Only Traveler’s costs gems. Other cloaks roll on eligible rewarded kills outside review combat. See app/utils/cloaks.js for sources and rates, public/hd-armory/cloak0–7.webp for art. HD uses separate layers, Classic gets equipment effects only. Existing cloth in the original suit remains visible when unequipped. New scripts/test-cloaks.cjs passed and shared suites passed once at batch end. bb074962 deployed. Phoenix equip and Dragonscale swap verified live. Phone review and real drop balance pending.

- **HD batch** — [Courtyard at 17,21](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=17&y=21&avatar=hd). 238bdeff verified live, then ebde1b0b recorded test cadence in AGENTS.md. 0e23100c verified live for Bastion and Journal fitting. On PR #42 HD map tours with avatar=hd, select a Walk heading before Attack, Block or Take hit. Four painted views with mirrored diagonals, eight walking frames, four painted combat poses with timed gear motion per view. See public/hd-armory/{hex,step,duel}0–2.webp and app/utils/map-avatar.js. Helmets swap head art. Gloves and boots use material masks. Costume controls are cosmetic. Use equipped shows inventory cloaks. Preserve arm swing, forward blades and fist grip. Armory remains side-on. Journal Keep in preview pins items by slot across pages without buying or equipping. Clear preview resets.
- **Guardians** — HD m2 Bastion, m5 Rootwarden, m8 Scree-Eye, m12 Frigate, m2_pyramid Sun Guardian and m10 Sentinels use existing spawn and reward budgets. Every second attack alternates warnings with dodgeable strikes. Existing m10 keeps use the river giant art at their original positions. Classic unchanged. Named duel previews remain separate. Check normal balance with review=normal on a temporary tour. No production deploy.
- **Verification** — New fitting and six guardian lifecycle tests passed. Ran shared suites once after the batch, 14,148 map cases, 960 Journal, 2,544 Armory and simulated touch/clearance checks passed. Next check live directional poses, physical mobile controls, stride and hand registration, guardian timing and other legacy enemies. No repeat sweeps without changes.
- **Active goal** — Replace cartoonish HD player art with realistic equipment-aware characters. Preserve Classic, stats, collision and saves. Dan wants desktop gameplay testing later. Continue automated and visual checks independently.
- **Done** — Enemy entrances in cad327b. Original sprite material overlays in 4b54134 are an interim fallback. [Armory](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/hd-armory/) in 7b743df is deployed. All 48 selections were exercised locally. Dragonscale and Match set were verified in the browser.
- **Assets** — `public/hd-armory/index.html`, body0–2 and item0–5 WebPs. Armor sets currently include the body and head. Weapons and shields are independent. See [equipment notes](hd-avatar-equipment.md) and `app/phaser/agents/player/playerContainer.js`.
- **Armory walk preview** — Each armor set has eight side-view poses (walk, steel, dragon). Switching sets preserves direction, frame, pause and equipment. Dan wants swords and axe heads up at rest and ahead of the heroine throughout the walk. Preserve the full natural arm swing. Use the wrist position to pitch the weapon forward during the backswing, then mirror the whole pose. Inspect frames 7 and 8 in particular with dragonscale and axe. Preserve the corrected sixth pose with the left boot supporting and the right leg swinging through. Run `node scripts/test-hd-armory.cjs` from the repo root. All 816 combinations passed in the stub DOM. Check the latest Netlify preview at both display sizes.
- **Combat study** — Attack, Block and Take hit support leather, steel and dragonscale in the Armory. Each has 16 poses. The two new sets use four strips each and separate hand and boot positions. Keep the same action, frame, playback state, gear and direction when switching armor. The Node harness passed 2,544 cases. Verify the latest Netlify deployment. Gameplay and stats are unchanged.
- **Inventory preview** — HD Stats uses the Armory standing art inside the existing slots. Unlocked supported armor, shields and melee items show equipped and proposed looks in item details. Family art is shared. Standing Journal layers now support six hats and helmets, five footwear items, four glove items and both hammers. Shared family art uses registered slices of the standing poses plus new WebPs in public/hd-armory. The base outfits still include bracers. Similar gloves can look identical. Other slots retain their icons. Unsupported body or hand art falls back to the prior doll. No new save fields. Preserve Classic and test using node scripts/test-journal-appearance.cjs.
- **Next** — 086454c deployed. Verified the level 1 Stats avatar, Simple Sword comparison and Robe item fallback in play. 08e0bb9 deployed and ten slot labels checked. 960 Journal combinations and 2,544 Armory cases passed. 748cd01 deployed. Verified Leather Shoes, Working Gloves and Fur Hat previews. Check live swaps and smaller screens. Add robe support and distinct glove art, then plan customization and animated layers. The Journal supports more individual layers than the map preview.
- **Deferred** — Desktop checks for docks, boarding, bridges and dialogs. Return to enemy motion, environment, combat effects, art audit and performance after avatar work. No current blocker. Check Netlify status for the latest push.

## Standing authorization for pushes and previews

Dan explicitly authorized pushing EmberQuest HD work to the feature branch and deploying previews on January 1, 2027. Continue using feature/emberquest-hd and PR #42 while active. No further confirmation is needed for routine pushes or preview deployments. Check the remote branch head before updating, verify Netlify preview status and share the preview link. This does not authorize merging the PR or deploying to production.

For in-game previews, give Dan a location-specific PR #42 link with map, x and y. For inventory use the [Desolate Mountains courtyard](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=16&y=20), verified on foot with Inventory available. Plain /play resumes ordinary state and Dan reported a ship on land there. Cause unconfirmed. Preserve saved progress and investigate separately. Use the whirlpool start only for ship tests.

The [HD armory preview](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/hd-armory/) is a standalone equipment and motion prototype. Three armor sets, four weapon choices and four shield choices include empty hands. Movement, attacks and live inventory integration for these new designs are pending. Preserve Classic mode.

## Map source in this repository

Edit `map-data/tiledata/` in this checkout for terrain, map flags, portals and spawns. The original 31 map modules and shared constants were copied byte for byte from DanMonroe/emberquest-map-data at 2ae7f945878d1411c226eeaec87059aed78927d5 (ISC). The pnpm link is relative to the repo root. The existing MapService imports still load modules on demand. No external checkout or manual linking is needed. Keep the terrain, artwork and tests together on the same branch. The independent repository is historical for this branch.

## Continuing the crossing review

Static review on January 1, 2027 used the 31 MapService entries at c52ecead and the emberquest-map-data default branch. Across 58,213 terrain records, 192 cells carry a `^B` marker, including 58 flagged docks. These counts describe cells, not individual structures. All 192 allow land travel. All docks have a land neighbor. Only Icewilde (m7) at (55,9) lacks an adjacent SEA flag. It has four ICE neighbors. Check icebreaker boarding there before considering any change to terrain or travel flags.

- final has 24 marked cells including 3 docks.
- cave1 has 8 marked cells including 0 docks.
- castle has 5 marked cells including 0 docks.
- m1 has 6 marked cells including 2 docks.
- m2 has 2 marked cells including 2 docks.
- m2_pyramid has 4 marked cells including 0 docks.
- m3 has 1 marked cells including 1 docks.
- m4 has 1 marked cells including 0 docks.
- m4-cabin has 2 marked cells including 0 docks.
- m5 has 9 marked cells including 4 docks.
- m6 has 15 marked cells including 3 docks.
- m7 has 5 marked cells including 3 docks.
- m8 has 4 marked cells including 0 docks.
- m9 has 3 marked cells including 3 docks.
- m10 has 8 marked cells including 6 docks.
- m11 has 10 marked cells including 4 docks.
- m12 has 12 marked cells including 9 docks.
- m13 has 67 marked cells including 15 docks.
- smallcabin has 1 marked cells including 0 docks.
- intro2 has 2 marked cells including 0 docks.
- intro3 has 3 marked cells including 3 docks.

The elevation table covers all ten m11 crossing cells and all four m2_pyramid bridge cells. Other maps need visual inspection before assigning any lift. The initial review started at [Icewilde from the bank](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m7&x=54&y=9), then the multi-cell spans and dock approaches on the remaining maps. The static checks do not establish foot alignment, artwork quality or successful boarding in play.

### Remaining crossings, January 1

Reviewed terrain crops for the remaining marked cells, including both castle entrances. Added visual relief for 155 deck cells across 12 maps. Twelve isolated tests passed with stair preview disabled. Sampled each new deck toward all six neighbors at 17 points per direction against the pinned map data, including the transitions to unraised water. No travel flags changed.

Of 192 marked cells, 189 now have relief. Three cabin markers (m4-cabin and smallcabin) are floor details. Pirate Bay has a continuous timber boardwalk through (19,19), the unmarked corner at (20,19), (20,20) and (20,21). Check both directions and the ends. The nine pirate landings and all 67 marked island cells were repainted. Keep palm trunks and crowns away from walkable decks. Where they conflict, repaint the vegetation into sand, water or low ground cover. Review the broken planks on m5 and m6 and the castle entrances in play.

Thirteen isolated elevation tests passed. On the PR preview before the art update, a fresh browser session started m9 at (20,4) by map tour. After walking to the wharf, clearing the tour query restored normal boarding. Keyboard input boarded 901 at (20,6), sailed to (20,7), returned and disembarked onto (20,5). The ship stayed at (20,6) as the player walked back to (20,4). Dan will do further gameplay testing.

### Mountain crossings, January 1

Inspected native terrain crops for all nine marked cells on m1, m2 and m3. The four Highland spans are straight timber. The two Highland piers and Scarstone landing have level decks. HD foot lift now follows the deck centers with a transition on all 25 adjoining land approaches. The desert landings use separate offsets because the painted centers sit below and above the corresponding hex centers.

Both m2 docks at (15,8) and (21,46) were repainted into the surf and dunes. The new offsets are 29 and 35 pixels. Inspect the m1 (23,24) seam and all side entries in play under fog. Ten isolated elevation tests passed with stair review disabled. Live movement and boarding remain unverified for this group.

### Icewilde follow-up

HD elevation now covers all three m7 docks and the two bridge cells. Verified the player's boots on (55,9), (52,44) and during southeast movement from (55,45) toward (56,45). Verified the vertical dock (39,33) after deployment. The boots sit on the boards, with a pale hexagon still visible underneath. Six elevation tests passed in an isolated Node harness with stair review disabled.

The three docks and southeast bridge were repainted at both terrain resolutions. The ruined port is one connected town with a market square, quays and a lantern-lit opening in the cemetery fence. Follow the cobbles north through the gates to (53,40), which retains its original destination cemetery (17,23). Inspect the assembled town across r3c2 and r3c3, including the switch to the southeast overview. Keep this entrance readable when revising the area. No collision or portal changes.

The rhinoreme starts at (39,34) with sea and ice travel (17). Map tour explicitly disables boarding in boardTransportProcessCallback, so moving onto the ship in tour mode cannot verify embarkation. Test boarding from (39,33) in ordinary gameplay and ice access at (55,9). Do not change terrain flags on the basis of tour behavior.

## Standing art rule for every CEHD session — no sticker effect

Paint permanent scenery into one continuous environment at every scale, down to the camps inside a stronghold. Apply this to mountains, forests, buildings, tents, docks, ruins and small details on every map. A flattened image can still look pasted together. Reject repeated miniature settlements, isolated cutouts, halos, abrupt edges and mismatched scale, lighting or perspective.

Design each place around its surroundings. Connect doors and tents to worn paths, carry paving under awnings, bank sand against walls, and use shared cast shadows and contact shadows. Vary silhouettes and spacing. Keep interactive or moving elements such as chests, enemies and ships independent where needed and ground them in the same scene.

### Docks, bridges and shorelines — every new map and revision

Dan wants permanent crossings painted into the landscape at both terrain resolutions. Design each crossing for its location. Choose materials, scale, wear and details from the nearby settlement, climate and terrain. A sheltered woodland landing might collect oak leaves, while exposed pilings show water stains and rope wear. Avoid repeating a stock deck with minor color changes.

Choose the landing shape from the shoreline and ship approach. Along a straight bank, run the wharf parallel to shore and moor the ship broadside against its outer edge. Keep the path clear between the posts. Use projecting piers in narrow channels and L-shaped landings in sheltered harbors where the turn fits. Keep ropes and cargo clear of the walking line. Preserve ship starts. Dan approved adjusting hex terrain restrictions where needed for parallel docks on January 1, 2027. Limit changes to the affected landing and approach. Keep the deck walkable, open water off limits to pedestrians and the berth accessible by sea. Record changed coordinates and flags. Test walking both ways, boarding, sailing away, returning and disembarking in ordinary gameplay. Check classic mode for effects of shared terrain changes. Check the empty berth, occupied berth and departure at both resolutions.

Ember Forest north (45,5) is the first parallel wharf. Gunboat 1101 moors on its north side at (45,4). Icewilde (39,33) retains a projecting pier in the narrow channel. Review each site individually.

The m9 west wharf at (20,5) follows the sandy bank. Keep the lantern and crates outside the path from (20,4) and (21,5). Galley 901 starts at (20,6). Its visual offset of 34 pixels toward shore fades over the first 60 pixels of travel. The boarding hex has 36 pixels of foot lift. Verify actual embarkation outside map tour. The blue pennant pier at (61,9) and island walkway at (36,31) retain their projecting shapes. HD foot placement follows each pier from the bank.

Paint the entire approach, span and bank together. Carry path wear onto the deck, overlap abutments with grass or rock, and match the surrounding brushwork, light and perspective. Let the water darken under the span and break around posts. Check for hard outlines, rectangular patches, halos, duplicate edges and abrupt changes in sharpness. Inspect the assembled image across tile seams and when switching detail levels.

Use the actual board coordinates and travel flags. Keep bridge ends connected to both roads and the dock aligned with its boarding tile. Check the player's feet and shadow at rest and throughout the step from dry ground onto the boards, across the span and back. Feet must stay on the walking surface, clear of rails and open water. Check diagonal and vertical crossings, normal fog, and embarkation where available. Use visual elevation for foot alignment when needed. For a visibly arched bridge, match the rise and descent to the painted crown. Keep flat decks level. Ember Forest’s stone arch at (36,7) adds six pixels above the usual foot offset between (35,8) and (37,7). Outside the parallel dock exception, preserve collision and movement rules. Preserve boarding, saves and classic artwork throughout. Record any checks still pending.

### Review before sharing

Before sharing a preview, inspect the exported map at overview and normal play zoom, including nested spaces, entrances and seams. Compare with approved references. If something looks pasted on, repaint that area before presenting it. Check that paths, puzzles, caches and entrances remain readable and reachable and that players can discover the artwork under normal fog. Record what was actually checked.

**Approved example (Dan, Dec 30)** — [Desolate Mountains courtyard at (16,20)](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2&x=16&y=20), [archived artwork](../public/images/maps/hd/m2-northwest.webp) in commit 8ad37543. The red awnings and stepped adobe buildings share the fortress walls, the pavers wear into sand at the gate, and wheel tracks lead into an open plaza. Use this level of integration for future settlements while adapting materials and architecture to the region. The earlier isolated little village clusters on bare sand were rejected.

## Working branch and reviews
- Maintain [Dan’s preview checklist](emberquest-hd-preview-checklist.md) as each new HD area goes live. Only Dan’s review checks an item off.
- Repository: DanMonroe/emberquest; active HD branch `feature/emberquest-hd`; draft PR #42. Do not merge into production/master unless Dan explicitly requests it.
- Use the existing Netlify deploy preview, not a new website or unrelated preview. Base: https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play
- Query parameters: `map=m9&x=54&y=20&fog=soft&spawnpreview=whirlpool` starts near the outer whirlpool aboard a randomly selected existing ship. Refresh reruns the preview scenario. Named spawn preview scenarios must be draft-host-only, use valid coordinates and preserve ordinary encounter logic outside the scenario. Verify the current commit's deploy status before claiming the preview is updated.
- Classic art remains available via existing debug art switch. Keep production gameplay and classic maps untouched.

## Art direction (Dan's approvals)
- Original fantasy game, rich painterly high-detail 2.5D/top-down tactical visuals. Maintain original hex projection & world orientation. Cohesive natural transitions; where similar tiles touch, treat the connected region as one painting rather than repeated copies. This applies to walls, mountain chains, forests, beaches and terrain boundaries.
- Never replace logical map geometry with generated-image geometry. Register artwork to authoritative tile coordinates; preserve travel flags except for the parallel dock adjustments described above. Preserve sight, obstacles, doors, portals, chests, docks, spawning, and story progression. If a decorative change might imply a new route or collision, call that out and review before release.
- Sea of Misdirection: **B / Tideforged Fortress** is approved. Both the inner fortress and outer defensive ring read as single flowing sculptural walls, not tiled identical towers and not two parallel walls. Golden/ivory wave-sculpted stone, varied buttresses/ornate towers, teal recessed details, coral and shell embellishment. Outer ring remains logically traversable per original flags; inner fortress gate tile remains open. 
- Beach art: golden dry/wet sand, shells, driftwood, pebbles, coastal plants, gentle surf and tide pools at edges. Keep routes clear.
- Distinct docks: red timber with lantern/crates at the north dock, weathered fishing timber and pennant at the east dock, ornate gold-and-teal ceremonial dock at inner fortress. Original dock tiles and boarding logic retained.
- Abyss whirlpool: approved B, large ominous black funnel with whitecap rings, continuous **counterclockwise** 3-second rotation. Both whirlpool variants are indestructible teleportation media, never defeated or fled; original teleport items and patrol retained. See [whirlpool notes](emberquest-hd-m9-whirlpool.md).
- Art references: [approved single-wall fortress](images/m9-tideforged-approved.webp), [mainland/coastal concept](images/m9-coast-reference.webp). Library originals: Unified tideforged wall around a sea fortress.png (libfile_56ec06487a448191b0c2003b7c86d2a1), Tideforged Fortress: Golden Sands.png (libfile_88b38a8b90548191b45008f260080eb8), Tideforged Ocean Stronghold.png (libfile_63f20858b1248191ba08daddac6cd141), Three Docks of Misdirection.png (libfile_c3ade703f0f48191b54d9998b5fe4c41). The repository references make the direction available without the originating chat.

- **Continuous Solid Walls (CSW) — approved named game-wide standard (Dan, Dec 30):** apply continuous architectural runs to castle interiors, all cabins, Marauder Hideout and other blocky connected constructions. Blend materials, corners, joins and architectural rhythm across tiles. For interiors, eliminate redundant detached outer wall outlines and the resulting black hollow strip between inner and outer walls: one contiguous solid wall immediately bounding playable floor. Black remains only outside the room; never expand the visible walkable floor into impassable space. Retain openings, corner geometry, and original collision/sight flags; do not replace two truly distinct structures or remove purposeful breaks. Audit and revisit previous HD areas if still repetitive. For two-sided walls (e.g., castle room/hallway, fortress and Marauder Hideout), a single solid cap and readable masonry faces on either side take the place of the hollow band, while both original playable sides remain accessible. Never imply that the solid cap is a walkway unless the original logical flags allow it. For single-sided rooms, remove redundant detached perimeter outlines rather than expose false floors. Use variation in regional materials, smooth natural joins and restrained relief; do not remove deliberately separate barriers. Option B (Tight Quarters) is approved: substantial honey-brown rounded sculpted timber, continuous pine/mountain frieze, and no hollow black band. [Approved cabin B](images/smallcabin-hd-review.webp). Dan chose B / Imperial Majesty for Royal Castle. Select materials by theme. Castle study superseded by the new draft. [Castle CSW concept](images/castle-csw-study.webp).
- Fog status: approved for now; do not continue adjusting without request.
- Fog of war: Dan prefers a single smooth continuous contour around the union of visible hexes, with nearly straight runs and rounded corners in all directions. It is acceptable to shade the outer portion of visible cells to hide the hex silhouette. Preserve the original logical FOV, explored shade, unseen blackout, and Classic fallback. The soft renderer uses a shared world-space blurred mask with conservative inset thresholds plus a wider graduated penumbra, so the overall field of view should not read as one large hexagon. Adjacent tiles must join seamlessly; the broad halo is attenuated in narrow corridors to keep the center readable. Test vertical and diagonal runs, isolated visible cells and mobile performance.

## Implementation workflow
- Standard large map native canvas 3527 x 3564. The four fallback quadrants and 16 streamed region patches share the same registered painting; streaming uses original logical world coordinates. See `app/utils/grounds-art.js`, `app/utils/regional-terrain.js`, and earlier map docs.
- Read [HD map audit](emberquest-hd-map-audit.md), [M8 mountains](emberquest-hd-m8-mountains.md), [M9 terrain](emberquest-hd-m9-terrain.md), and [catch-up](emberquest-hd-catchup.md) for implementation history. Review mobile camera transitions and art/logic alignment in the live draft; do not describe static composites as gameplay screenshots.
- Keep the separate future gameplay expansion ideas in [next-phase ideas](emberquest-next-phase-ideas.md); focus current work on graphics unless Dan asks otherwise.

## Pending player review — Dec 30
- Submariner (m9-castle): [preview](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9-castle&x=16&y=11&fog=soft); continuous teal shell-carved architecture and coral sandbanks. Additional lagoon view [preview](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9-castle&x=31&y=18&fog=soft).
- Frostwood (m10): [snowy interior](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m10&x=24&y=20&fog=soft), [southern transition/keep vicinity](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m10&x=35&y=35&fog=soft).
- Tight Quarters (smallcabin): [preview](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=smallcabin&x=7&y=6&fog=soft); approved option B, substantial rounded timber and continuous carved frieze without the hollow black double-wall strip; warm floor. Visual design approved; gameplay review pending.
- Do you want to build a Yeti? (icecave): [preview](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=icecave&x=14&y=3&fog=soft); sculpted blue ice walls and snow corridors.
## Dec 30 — CSW and Sea encounter review
- [Royal Castle](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=castle&x=28&y=14&fog=soft) — B, emerald and gold sculpted central walls. Surrounding wall caps follow original silhouettes. Check patch transitions, gates, lights, both playable sides and character overlap.
- [Meadow Cabin](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m4-cabin&x=13&y=6&fog=soft), [Hilltop Cabin](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m8-cabin&x=14&y=8&fog=soft), [Marauder Hideout](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=final&x=25&y=31&fog=soft). Review furniture and fixed lighting against new art. Marauder uses continuous volcanic rock only for Xu/Xue wall terrain.
- Submariner has a new wave-carved cap. Review [fighter](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9-castle&x=36&y=16&fog=soft&spawnpreview=merfolk-fighter), [siren](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9-castle&x=36&y=16&fog=soft&spawnpreview=merfolk-siren), [wave](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m9-castle&x=36&y=16&fog=soft&spawnpreview=elemental-wave). Spawn at original pool (36,17). Refresh for entrance, tap for review defeat. Sea creatures use aquatic emergence and sinking. Shore creatures use land entrance and existing death effects. Both whirlpools remain teleporters. Merfolk have three painted poses each mapped to original timings.
- [Ember Forest](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m11&x=32&y=16&fog=soft) initial terrain pass from pinned tile data with water mask and ten crossing positions. Four native quadrants only. Check path alignment, later regional textures and encounter art. Frostwood encounter follow-up includes Goliath, ancient cyclops, goblin rider, electric myriapod and keep.
- All new art pending in-game review. No new movement or visibility flags. Recheck other earlier areas for remaining blocky runs, especially boundaries adjoining gates and voids.

## New chat starter
“Continue EmberQuest HD. Read docs/emberquest-hd-handoff.md on feature/emberquest-hd in DanMonroe/emberquest, inspect draft PR #42 and use its existing Netlify gameplay preview. Apply the standing no-sticker rule and review both the whole map and its interior details. Preserve the approved style and logical map geometry. Continue from the current branch head.”

## Draft review updates
Direct map URLs on deploy-preview-42 default to unobscured terrain, even with fog=soft. The Fog off / Fog on button toggles both fog layers for the tour without altering actual sight, discovery or normal gameplay. Direct map URLs allow unrestricted terrain movement and use a temporary save. Only the whirlpool scenario explicitly starts aboard ship. Keep production travel unchanged.
- Sea of Misdirection (34,31) faces the single pier at (36,31). Maintain exactly one painted structure at each boarding hex in the shared source for streamed and fallback textures.
- Castle central hall posts capped, Igloo carved ice CSW. Hill Cemetery has an existing continuous iron fence with a deliberate break.
- Ember Forest (34,14) uses sixteen regional textures. For enemy reviews use m11 at (10,7) with spawnpreview=elemental-vine-beast, eyestalk or young-eyestalk. Sea Serpent has a unique encounter at (49,12).
- Pirate Bay (33,25) has initial terrain only. Review shoreline alignment, ships and enemies next.

## Pirate Bay and regional chests — HD draft
- Titan’s Remains fossil skull and crossed bones, red glowing eyes with fire under the brows. Keep the water navigable. Use B Corsair docks with red timber, iron straps, brass, lanterns and pennants. Include docks in final terrain. Each pier must join shore, once per original DOCK, with no duplicate artwork. m12 hexes (35,8), (6,13), (38,19), (47,19), (5,22), (25,23), (32,27), (30,37), (23,39). Concept illustrations are style references only.
- Stylize chests throughout HD by region. Share a glint, hinged opening, brief golden light and settled open state. Respect existing reward and saved collection logic. Keep chests separate from painted terrain. Pirate Bay uses Corsair’s Cache with crimson wood, iron straps, brass skull lock and rope handles at GC8V6XE (20,25) and GC8V6XF (24,12).
- Pirate Bay uses four registered quadrants, nine baked Corsair docks and FOV-clipped animated brows controlled by Fire. Check m12 (24,19) and (35,20). Both chests use four poses, a one-shot dialog animation and a saved open state. Review from (23,12) and (19,25). See the regional chest update below.

## Wandering Islands (m13)
HD terrain registered to the 66 × 50 source grid. Four native quadrants. Teal pennants mark 15 docks. Keep the other bridge spans and four internal portal locations distinct. Mariner compass chests at (15,8), (31,15), (39,24) share the Pirate Bay animation sequence. The Dragon Plate cache retains its original tent and hidden sign actions. Review docks from (14,12), the central channel from (34,20) and the mountain crossing from (30,40). Regional streaming remains pending. All eleven actor types now have HD mappings.

### Tropical beach revision for review
Dan wanted a more integrated shoreline after reviewing the stone causeways. The Tidal Labyrinth direction replaces the masonry in e6ce041e with sandy routes, surf, palms, volcanic rock and an explorer camp. Keep the original maze, underwater ruins, mountain flags at (31,20) and (41,11), tent and sign interactions, chest animations, 15 docks and 52 crossing tiles. Review (36,23) at 0.44 zoom.

### Tropical B — planted limestone cliffs
Dan chose the middle panel of Three tropical beach maze styles at (19,10), zoom 0.95. Preserve continuous warm raised limestone ledges, trailing plants, varied palms and banana leaves, hibiscus, crabs, shells, washed-up weed and driftwood. No repeated jagged mountain stamps or dark trench texture. Check the actual rendered terrain against the concept and retain the original tile layout. These beach decorations are static. The volcanic art was subsequently replaced by waterfalls.

### Waterfalls at (31,20) and (41,11)
Both falls are painted into the northern m13 terrain quadrants. The western spring drops into a rock basin beside a sand path. The eastern twin falls feed the lagoon. No landmark sprites. Only the water highlights animate through the existing visibility-clipped water effect. Do not restore vent textures or change the original Mv travel and sight flags.

Twin Falls island at (43,12) now has continuous foliage over the former sand wedge, preserving land travel on this forest hex. Keep the adjacent channel clear.

## Cross-map enemy art audit
See [enemy inventory](emberquest-hd-enemies.md). Run `node scripts/enemy-inventory.cjs` after art changes. Audit all maps together and reuse shared keys. The expedition atlases cover the 33 remaining active keys plus the pirate galleon and the standard and rescue gryphons. All 97 active keys and 38 transport configurations pass static frame checks. Review animation quality separately. Preserve the original timing, stats and spawn logic.

## Pirate Bay ship encounter
The HD branch adds a wandering pirate galleon at (8,23) through withGalleon. It shares the original seven-ship limit and spawn interval. The seven ghost locations are unchanged. Review from the west dock at [5,22](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m12&x=5&y=22&spawnpreview=pirate-galleon). The named preview forces the ship only on the draft host.

## Desolate Mountains and naval fire
The m2 HD terrain uses four registered quadrants. Check the southern ridge at (21,36) and the courtyard at (16,20). No movement flags changed. Soft fog extends the painted view up to two connected mountain cells beyond visible faces without expanding actor sight or discovery. Check caches (13,20) and (14,27), pyramid (41,21), and docks (15,8) and (21,46).
HD ship cannons use a visual arc above the original physics path, a muzzle flash, water spray on misses and sparks and smoke on hits. Reduced motion suppresses the arc and particle trails. Tower shots retain their existing effect.

The draft pirate-galleon scenario loops a visual-only cannon exchange after spawn. The pirate misses toward the dock and the return shot hits the hull. Leave the pirate alive to watch. Uses the HD combat renderer without damage or resource costs.

## HD battle sound and ranged attacks
Use the [Meadows spider](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m4&x=9&y=6&spawnpreview=spider) for webs and return arrows. The original spider spawn is (12,6). Tap the creature to review victory. The existing Pirate Bay broadside uses naval music. Phone browsers may require a tap for sound.
Four original instrumental MP3s in public/audio/hd follow the music mute and volume settings. The final unique winged demon uses the boss cue. Combat fades back to exploration after inactivity. Use ranged-art.js for the shared player and enemy flight visuals. Keep original collision, inventory and damage rules.

## Lost Pyramid (m2_pyramid)
The original 2124 × 1836 interior has four HD patches, six fire bowls with light anchors, animated molten rock and a four-frame scarab cache. Keep both exits (8,22) and (9,23), the four bridge hexes and the cache (23,9) reachable. All 211 ordinary land cells connect from the starting point. No terrain restrictions changed. Inspect the [approach](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2_pyramid&x=11&y=17), [bridge](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2_pyramid&x=16&y=14) and [inner chamber](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2_pyramid&x=20&y=11).

The [royal treasury](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2_pyramid&x=24&y=6) has a lapis throne, gold lion armrests, jackal guardians and five additional fire bowls. Keep the king's possessions integrated into the galleries and the central carpet clear for the scarab chest. The furnishings are painted scenery.

Keep the royal scarab cache prominent at 2.5× the ordinary regional chest scale throughout all four poses. The pickup body remains centered and unchanged at (23,9).

## Reusable HD elevation and item direction
In app/utils/visual-elevation.js add a relief entry keyed by the exact map name. Use heights keyed by x_y in native map pixels. Unlisted hexes stay at zero. The surface interpolates across staggered hex centers using the board's own world coordinates. Paint risers, shadows and matching top faces in the backdrop. Center the rug, steps and podium on the approach axis. Keep the logical board, physics, FOV and pickup coordinates flat. Actor children, bars, contact shadows and chests rise during rendering. Ranged effects blend between launch and landing elevations.
For mirrored item art set items['chest:1'].facing to 'sw' for the southwest side or 'se' for the original. An individual chest's spriteConfig.facing takes precedence. Use the same orientation for every pose.
Test the [stairs](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2_pyramid&x=19&y=11) walking northeast through (20,10), (21,10), (22,9) to the cache at (23,9). Check the reverse, the arched bridge and the throne steps. The royal platform rises 30 pixels, the highest throne landing 36. Classic art stays flat.

Use the [fixed camera stair review](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m2_pyramid&x=20&y=10&stairs=1) to watch the actual player move between 0, 15 and 30 pixels. Only this draft scenario pauses random spawns. Tap the map to resume manual movement.

## The Highlands (m1)
Four native patches with shared ridge, meadow and shoreline transitions. Preserve crossings at (24,6), (21,13), (52,20), (23,24) and the docks at (19,36), (56,13). Soft fog uses the same mountain-only extension as m2. Three Highland chests share the four-pose emerald eagle design and original unmounted requirements and pickup bounds.
The walking regions connect by gryphon. Preserve all four nests, including the [first gryphon](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m1&x=47&y=39) at (48,38), and the mount sign at (47,40). The dock side includes the [rocky cache](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m1&x=22&y=30) at (21,30). The nests (26,28) and (51,27) serve the region containing [snow](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m1&x=32&y=10) and [green valley](https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play?map=m1&x=18&y=40) caches at (33,11) and (17,40). Fourth nest (41,12) is on the snow shelf near the eastern dock.

## Scarstone Mountains (m3)

Preserve the visual joke Dan identified from Monty Python and the Holy Grail. The small white rabbit patrols (44,37) and (44,38) near the Cave of Arrrrgh. Keep its ordinary appearance and original behavior. The rabbit is an actor and should never be baked into the painting.

The four native patches share one painting. Inspected its overview and native crops across the Chilly Cabin seam at (32,16), cave at (42,36) and dock at (27,42). Preserve the approaches at (32,17), (43,37) and (28,42). As on the Highlands, extend scenery only for contiguous mountains. No gameplay sight or traversal changes.

## Scarstone interiors

Use the [linked review checklist](emberquest-hd-preview-checklist.md) for direct gameplay starts. Leave Dan's boxes unchecked until he confirms each review. Include direct links in chat too.

Chilly Cabin uses joined timber walls and flat rugs. Keep the lever (18,8) and trapdoor (25,10) as separate interactive sprites. The trapdoor leads to the ice mine ladder at (14,5). Leave room for the Secret Cave cache at (12,8). The Cave of Arrrrgh has a suspended bridge leading to the return portal (24,7), with the right chamber cache at (29,2). Preserve the deep chasm, frayed rope bridge, mining equipment, crystal veins and the small helmet on the approach. These are painted details. Inspect the bridge and return, the ladder, the two caches and the lever puzzle separately. All three backgrounds were checked against hex centers at overview and by detail crops. Keep original map data authoritative.

## Scenery that awakens

Dan wants future map passes to look for places where scenery can become an enemy. Check terrain, existing encounters, lanes, portals and line of sight first. See the [linked reviews](emberquest-hd-preview-checklist.md) and [regional candidates](emberquest-next-phase-ideas.md). Crystal encounters are named, draft-only visual sparring sequences. Their frost, barriers, attacks and deaths don't modify stats, inventory, terrain or progression. The Sleeping Sentinels preview uses three Frostwood keeps, one on each bank and one at (37,38) in the channel. Leave the ordinary four-keep map intact. The upstream start (26,37) pauses three seconds before a six-step approach. Tap or steer to take over. The scene uses a local terrain patch, proximity triggers, staggered reveals and existing keep projectile events. Keep ordinary maps and classic art unchanged.

### Amethyst Sovereign
The opt-in PR #42 crystal-boss encounter at cave1 (30,5) shares the amethyst sprite sheet. Its four hearts, attacks, cooldowns and win/loss state live in crystal-duel.js. No rewards or saved character changes. Preserve both automatic demos and keep the boss separate from ordinary encounters. Check the [playable encounter](emberquest-hd-preview-checklist.md) on touch devices.

Dec 31 — Dan requested proximity awakening. Within 140 world pixels of the dormant crystals and with their tile in the current field of view, the full 1.5-second rise begins automatically. Keep the name and instructions hidden until then. Tapping dormant crystals has no effect. Impact feedback uses the position at damage resolution, so moving afterward cannot change Hit to Clear or vice versa. Ran focused proximity and combat checks in Node. Touch review and post-deploy visual verification remain open.

### Regional semi-boss drafts
Dan wants one consolidated review later. Refer to the [preview checklist](emberquest-hd-preview-checklist.md) for Silverwood, Lost Pyramid, Embattled Cliffs, Pirate Bay and the Desert. Each uses a temporary duel with the Sovereign's 140 world pixel range and current sight requirement. The wreck starts aboard frigate 1202. Named HD reviews suppress ordinary agents and uniques. No items or persistent rewards. These are first-pass effects and existing HD actors with procedural resting forms. Check the terrain blend, fog, movement, boarding, combat timing and touch targets in live play before approval. Node checks covered logic and mocked scenes with atlas frame lists. No live visual sign-off.

The two original automatic demos remain available. The separate frost-boss duel freezes weapon use on hits. The sentinel-boss duel uses galley 1001 with manual sailing, three sequential enemies and four shared hearts. All eight are draft-only. A simulated scene reached the third Sentinel victory. Check physical controls, fog and art in final review.

### Duel effects and reward concepts
Effects use the existing sound sprite and mute/volume controls. Frost disables attacks briefly. The Rootwarden's heavy hit blocks tap movement for 1.25 seconds while attacks remain available. A heavy hit pushes away from Scree-Eye, the Bastion and Sentinels, or pulls toward the frigate when an adjacent visible travel tile is available. Verify against actual movement, fog and blockers. These are HD draft effects only.

Victory names below are temporary feedback. Proposed powers are design notes for balance review. No awards, equipment, saves or stats change.

| Review | Trophy | Possible power |
| --- | --- | --- |
| crystal-boss | Prism Bow | Split a charged shot between two targets. |
| frost-boss | Rimeguard | Shorten the next weapon freeze. |
| sentinel-boss | Riverstone Keel | Resist one tidal push while aboard. |
| rootwarden | Briar Knot | Break the first snare in a fight. |
| sun-guardian | Sun Disc | Reveal a hidden marking in a lit chamber. |
| scree-eye | Crag Boots | Brace against the first knockback. |
| drowned-frigate | Ghost Anchor | Cancel one undertow per voyage. |
| dune-bastion | Sandglass | Extend the next heavy attack warning. |

### Arena and legacy map coverage
The Arena shares the single-image HD loader with the cabins and adds no blockers or lights. See the updated map audit for reachability. Leave intro and play on their original art unless the legacy scenes return to normal play. The exported Arena was checked at overview and detail scale. Live approval is pending.

## Pending interface work

Dan added the top menu, every dialog and the full inventory system to the HD backlog. Track each independently in the [interface checklist](emberquest-hd-preview-checklist.md#interface-and-inventory). These are planned updates. No gameplay or economy changes have been agreed.

### Enemy motion
Dan encourages extra frames, special entrances, styling and dying animations. See the enemy inventory and consolidated checklist. The bear and crab have six extra HD poses each. Classic and reduced-motion modes retain the fallback. Node simulations covered defeat cleanup and reduced motion. Live visual checks remain pending.

## Royal Castle progression rule

Dan requires all new Royal Castle enemies to stay absent until the player has passed through the training maps. Gate creation and restoration before spawning, including disguised enemies, visuals, sounds, damage and targeting. Preserve ordinary scenery, treasure and existing progression. Confirm the actual training exit before wiring the unlock. Persist completion per save. Keep the castle protected when completion is unknown, including older saves. Preview travel must never grant completion. This is a requirement for future spawns, pending implementation.

### Corsair Mimic

The first mimic is a named HD draft encounter in Pirate Bay only. Its closed Corsair image is scenery, separate from the chest and cache systems. A successful tongue strike attempts one visible land step toward the mimic. False Doubloon is a temporary victory label. The scene simulation exercised six poses and retry. Live visual and touch checks are pending. Royal Castle has no mimic. The future castle training restriction remains in force.

### Regional chest size and art update
Dan wants larger chests adapted to each setting. The ten map themes cover 31 placements on 21 maps. Regalia covers Royal Castle and Castle Grounds North. Glacier covers ice interiors and Frostwood. Greenwood covers the Meadows and timber cabins. Sunvault covers the desert. Amethyst covers Cave of Arrrrgh and Embattled Cliffs. Cinder covers Ember Forest and the Marauder Hideout. Mariner also covers Castle Island and both Sea of Misdirection maps. Keep the existing Highlands and Pyramid scale, the cemetery coffin and custom exceptions. The Corsair Mimic shares Pirate Bay's display scale.

Use the actual chest theme for reward dialogs since cache codes can repeat. Keep the 444 × 380 frame canvas and inverse body compensation. Simulated checks covered fresh and collected textures, original art mode and pickup sizing. Check occlusion, touch, visibility and reward placement in live play.

### Silverwood wildlife
Dan encourages original enemies with distinct entrances, combat styles and dying poses. Three opt-in HD scenes use Silverwood's real terrain and a temporary duel. See the Silverwood wildlife section of the review checklist. Each sprite sheet contains two columns and three rows of 288 × 256 frames. The Thorn Wolf pounces at the player's previous position. Coppercap alternates a spore puff with a damaging ring that leaves the middle safe. The Lantern Wisp tracks for the first 45% of the warning then locks its target. Losing sight cancels pending attacks and retains current health. Trophy names are temporary labels only. No changes to normal spawns, inventory, Castle or progression.

The Node harness passed all 18 spawn-preview test bodies and simulated each forest scene through concealment, victory and retry. Live art, controls and encounter balance remain pending. Keep the consolidated review links in the checklist for Dan.

### Silverwood regular HD encounters
Dan approved adding wildlife to ordinary Silverwood encounters. Once the existing spawner picks a dog, Wose Sapling or Fire Wisp, one in three eligible HD rolls uses Thorn Wolf, Coppercap or Lantern Wisp respectively. These are named visual variants with their own idle, attack and defeat frames. The original host sets normal combat, patrol, level and loot. Special duel mechanics and trophy labels stay in the three named review scenes. No extra spawn slots or timers. Missing sheets and classic art retain the original actors. Scripted checks covered all 15 locations. Live fog, balance, visuals and touch remain on the review list.

## Frozen Crown • Dec 31
Dan approved a full northern map and moving access to GC8V6XT. The Icewilde shelter (45,5) now marks the pass. Frozen Crown is 66 × 50. The northeast igloo (52,8) reuses the pinned interior, chest, code and 42 gold. Return through (17,3) to (52,9), then (32,48) to Icewilde (45,6). App-side overrides leave the map dependency unchanged.
Polar bears and Arctic wolves reuse bear and dog combat with separate six-frame sheets. King of the North (14,10) is optional in normal play, has independent duel hearts and a cosmetic Frost Fang victory label, and resets on map re-entry. Ordinary movement and camera zoom stay available. No saved boss reward. Check mobile fog, balance, route and saves in consolidated testing.

## Royal Forge and Ranger’s Journal
Dan approved the combined interface direction and requested scrolling or page turns on parchment. Royal Forge uses gold, navy and ruby for the header, settings, stats and reward actions. Ranger’s Journal uses parchment for inventory, messages, caches and help. Native reading regions allow vertical scroll. Inventory category changes animate the details leaf unless motion is reduced. Check keyboard scrolling, small landscape devices, enlarged map, purchase and swap persistence during consolidated testing. The concept images are visual references. No game balance or price changes.

Dan rejected the CSS-only menu pass. Use the painted journal, forge frame and concept toolbar sprites under public/images/interface. Inventory opens to Weapons. Keep interactive text and item actions live. Verify against the original concept images at phone and desktop sizes.

## Landscape dialog repairs
Dan requested removal of the Credits tab and page. Cache entries use native details with the text inset past the leather spine. Cookies and message history share those margins. Settings, Help, FAQ and Self Help use one fixed Royal Forge frame with a scrolling center. Verify small landscape height, expanded caches, both sliders and recovery controls on iPhone.

## Loading artwork
Five original vistas in public/images/vistas replace the portal pattern, planks and cartoon loading dialog. Boot uses 0–80% for common assets, then 80–99% for scene assets. Portal loads use 0–99%. Scene creation sets 100% and releases the visual overlay. Percentages describe loader stages, not bytes. Existing quotes remain during travel. No new delay on cached maps. Review transitions, reduced motion, landscape phones and saved respawns.


### Public landing page
The root route uses the realm vista and a transparent gold EmberQuest title. Both Play links lead to /play. Keep the TeamMonroes byline, Castle Storeroom puzzle link and shared Instructions component. Check the guide jump and Play links in portrait and short landscape during device testing.

### Ember Forest canopy
HD m11 draws copper and gold leaves below fog and actors on currently visible forest tiles. Review near (32,16), with Foliage on and off, and with reduced motion. No tile or encounter changes.

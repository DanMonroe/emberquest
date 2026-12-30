# EmberQuest HD — continuation handoff

This is the living context for a new chat or coding session. Read it and the current branch before making changes. Update it with new approvals and implementation decisions. Dan owns the original game and art direction.

## Working branch and reviews
- Repository: DanMonroe/emberquest; active HD branch `feature/emberquest-hd`; draft PR #42. Do not merge into production/master unless Dan explicitly requests it.
- Use the existing Netlify deploy preview, not a new website or unrelated preview. Base: https://deploy-preview-42--eager-shaw-5f97a8.netlify.app/play
- Query parameters: `map=m9&x=54&y=20&fog=soft&spawnpreview=whirlpool` starts near the outer whirlpool aboard a randomly selected existing ship. Refresh reruns the preview scenario. Named spawn preview scenarios must be draft-host-only, use valid coordinates and preserve ordinary encounter logic outside the scenario. Verify the current commit's deploy status before claiming the preview is updated.
- Classic art remains available via existing debug art switch. Keep production gameplay and classic maps untouched.

## Art direction (Dan's approvals)
- Original fantasy game, rich painterly high-detail 2.5D/top-down tactical visuals. Maintain original hex projection & world orientation. Cohesive natural transitions; where similar tiles touch, treat the connected region as one painting rather than repeated copies. This applies to walls, mountain chains, forests, beaches and terrain boundaries.
- Never replace logical map geometry with generated-image geometry. Register artwork to authoritative tile coordinates; preserve travel flags, sight, obstacles, doors, portals, chests, docks, spawning, and story progression. If a decorative change might imply a new route or collision, call that out and review before release.
- Sea of Misdirection: **B / Tideforged Fortress** is approved. Both the inner fortress and outer defensive ring read as single flowing sculptural walls, not tiled identical towers and not two parallel walls. Golden/ivory wave-sculpted stone, varied buttresses/ornate towers, teal recessed details, coral and shell embellishment. Outer ring remains logically traversable per original flags; inner fortress gate tile remains open. 
- Beach art: golden dry/wet sand, shells, driftwood, pebbles, coastal plants, gentle surf and tide pools at edges. Keep routes clear.
- Distinct docks: red timber with lantern/crates at the north dock, weathered fishing timber and pennant at the east dock, ornate gold-and-teal ceremonial dock at inner fortress. Original dock tiles and boarding logic retained.
- Abyss whirlpool: approved B, large ominous black funnel with whitecap rings, continuous **counterclockwise** 3-second rotation. Both whirlpool variants are indestructible teleportation media, never defeated or fled; original teleport items and patrol retained. See [whirlpool notes](emberquest-hd-m9-whirlpool.md).
- Art references: [approved single-wall fortress](images/m9-tideforged-approved.webp), [mainland/coastal concept](images/m9-coast-reference.webp). Library originals: Unified tideforged wall around a sea fortress.png (libfile_56ec06487a448191b0c2003b7c86d2a1), Tideforged Fortress: Golden Sands.png (libfile_88b38a8b90548191b45008f260080eb8), Tideforged Ocean Stronghold.png (libfile_63f20858b1248191ba08daddac6cd141), Three Docks of Misdirection.png (libfile_c3ade703f0f48191b54d9998b5fe4c41). The repository references make the direction available without the originating chat.

- Fog of war: Dan prefers a single smooth continuous contour around the union of visible hexes, with nearly straight runs and rounded corners in all directions. It is acceptable to shade the outer portion of visible cells to hide the hex silhouette. Preserve the original logical FOV, explored shade, unseen blackout, and Classic fallback. The soft renderer uses a shared world-space blurred mask with conservative inset thresholds plus a wider graduated penumbra, so the overall field of view should not read as one large hexagon. Adjacent tiles must join seamlessly; the broad halo is attenuated in narrow corridors to keep the center readable. Test vertical and diagonal runs, isolated visible cells and mobile performance.

## Implementation workflow
- Standard large map native canvas 3527 x 3564. The four fallback quadrants and 16 streamed region patches share the same registered painting; streaming uses original logical world coordinates. See `app/utils/grounds-art.js`, `app/utils/regional-terrain.js`, and earlier map docs.
- Read [HD map audit](emberquest-hd-map-audit.md), [M8 mountains](emberquest-hd-m8-mountains.md), [M9 terrain](emberquest-hd-m9-terrain.md), and [catch-up](emberquest-hd-catchup.md) for implementation history. Review mobile camera transitions and art/logic alignment in the live draft; do not describe static composites as gameplay screenshots.
- Keep the separate future gameplay expansion ideas in [next-phase ideas](emberquest-next-phase-ideas.md); focus current work on graphics unless Dan asks otherwise.

## New chat starter
“Continue EmberQuest HD. Read docs/emberquest-hd-handoff.md on feature/emberquest-hd in DanMonroe/emberquest, inspect draft PR #42 and use its existing Netlify gameplay preview. Preserve the approved style and logical map geometry. Continue from the current branch head.”

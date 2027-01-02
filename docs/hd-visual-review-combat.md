# Visual-review combat and death animation

The HD draft preview host defaults to invulnerable player and tap-to-defeat any visible ordinary enemy. Actual level and equipment are not changed; review defeats skip rewards, kill statistics and unique-death persistence. Noncombat specials are excluded. Production and classic comparison do not enable this mode. Append `review=normal` to use normal combat on the preview.

Repeatable cemetery encounters (same encounter locations/pools as the original map):
- `/play?map=cemetery&x=20&y=16&fog=soft&spawnpreview=skeleton`
- `/play?map=cemetery&x=20&y=16&fog=soft&spawnpreview=ghost`
- `/play?map=cemetery&x=20&y=16&fog=soft&spawnpreview=zombie-wose`

Wait for the creature, then tap its tile. It returns after 3.3 seconds, repeating the skeleton emergence if applicable. These explicit review encounters keep the selected creature at its original spawn until defeated, and suppress random encounters only for that scenario.

Death is a separate, temporary display effect captured at the original enemy position; the original enemy is removed from the board normally with no new blocking objects or drops. HD styles: skeleton disassembly, ghost mist, wose toppling, fire embers, ice shards, aquatic sink/ripples, stone rubble, and standard fall. Effects honor visibility and are slowed for preview. Existing classic-art defeat remains immediate. Future custom poses can replace a style without changing combat.

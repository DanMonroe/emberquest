# Island of Death and Marauder Hideout — encounter art

The original encounter lists and unique final boss were checked against the active (not commented-out) animation definitions in the classic agent pool. Five existing HD types (hellhound, myriapod, mudcrawler, fire wisp, elemental golem) are unchanged.

Repainted 17 additional encounter types:
- Armored myriapod, giant mudcrawler, red salamander, black wyvern, green wyvern, bloodbat.
- Blasphemists, chaos hero, fireghost, flappers, lesser demon, winged demon.
- Fireslicer, general, goblin impaler, shaman, siege trooper.

The three source pose paintings are registered at 4× native sprite dimensions to 108 active classic animation frame names, in four alpha WebP atlases. Original logical frames, timing, scale, gameplay stats, flags, inventory, aggression, spawn rules and combat remain unchanged. Some longer sequences reuse three painted poses fitted to the varying original frame shapes rather than requiring a unique new painting per frame. The fireghost's six death frames fade toward smoke/sparks; melee and ranged poses stay distinct for the winged and lesser demons and general.

![Registered encounter frames](images/volcanic-encounters-review.webp)

The documented sprite assembly program is `scripts/render-volcanic-encounters.cjs`; supply the original three generated alpha sheets through a manifest with key, art, ids and optional custom cell bounds. Atlases load only in HD mode; classic fallback applies if any required frames are absent. Existing global HD registry and ship art are retained.

Static audit: original active animation frame names, four atlas resource dimensions, frame positions/registration, configuration-only changes and fallback selection validated. Live combat, death transitions and mobile texture/performance review remain pending.

# Equipment Studio

A copy of Character Studio (CB-human, commit 2198e92) that saves clothing as game items for Outer Corefall: Second Earth. Character Studio itself is unchanged.

## Make an item
1. Choose the clothing in the Wardrobe tab.
2. Open the Equipment tab. Set name, slot, layer, rarity, weight (lb) and stats.
3. Check the ticked parts, then press Save as equipment item.

You get `<item>_m.glb`, `<item>_f.glb` and an updated `items.json`.

Base male and Base female are built in (`js/bases.js`).

## Catalog
The Equipment tab lists all 233 items from the master catalog (`js/catalog.js`). Click one to put it on by itself with its name, slot, rarity and draft weight filled in, then press Save as equipment item.
- ready (51): made from an existing model
- needs detail (72): a stand-in from an existing model; it still needs its own features
- not built yet (110): no button action until it is modeled

## Not done yet
- Rigid gear (backpacks, holsters, weapons, tools)
- Which body areas an item hides, tint colors, clipping warnings, animation preview checks
- Saving straight into a chosen folder
- Loading the items in the game

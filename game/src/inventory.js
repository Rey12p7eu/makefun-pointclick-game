// The inventory: what the player carries, and the strip that shows it.
// Three objects, each with a name and a short line for when it is picked up.
// The icons are drawn by render.js from the shapes named here.

export const ITEM_KEY = 'brass-key';
export const ITEM_RAGS = 'oiled-rags';
export const ITEM_FLINT = 'flint-striker';

export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', shape: 'key' },
  [ITEM_RAGS]: { id: ITEM_RAGS, name: 'Oiled Rags', shape: 'rags' },
  [ITEM_FLINT]: { id: ITEM_FLINT, name: 'Flint Striker', shape: 'flint' },
};

/** The player carries this item. */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Pick an item up, at the back of the strip. */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Use an item up: it leaves the strip. */
export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
}

/** The item held ready to use on a hotspot, or null. */
export function selectedItem(state) {
  return state.selected;
}

/** Hold an item ready (click it again to put it back). */
export function toggleSelect(state, id) {
  state.selected = state.selected === id ? null : id;
}

/** The strip slot an inventory item sits in, in logical coordinates. */
export function slotRect(state, index, layout) {
  return {
    x: layout.left + index * (layout.slot + layout.gap),
    y: layout.top + (layout.height - layout.slot) / 2,
    w: layout.slot,
    h: layout.slot,
  };
}

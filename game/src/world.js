// The game's rules and state, with no drawing and no browser in it: the
// hotspots, the puzzle chain, and what each click does. Every function takes
// the state from state.js and returns an event naming the sound to play, so
// the caller can react without the world knowing about screens or sound.
//
// The chain: talk to Silas (the key appears) -> take the Brass Key -> open the
// Locked Toolbox (the Oiled Rags) -> lay the rags in the Lantern Burner ->
// Silas hands over the Flint Striker -> strike the burner (the lamp burns) ->
// pull the Clockwork Crank (the beam cuts the fog, the game is won).
//
// A click on a hotspot uses the selected inventory item when one is held, and
// otherwise the matching item already carried; a wrong item is refused with a
// line, never silently swallowed.

import { HOTSPOTS, TYPEWRITER_CPS, BEAM_SWEEP } from './config.js';
import {
  openDialogue,
  closeDialogue,
  typeDialogue,
  SCREEN_END,
  SCREEN_PLAY,
} from './state.js';
import {
  ITEM_KEY,
  ITEM_RAGS,
  ITEM_FLINT,
  hasItem,
  addItem,
  removeItem,
} from './inventory.js';
import {
  SILAS_FIRST,
  TAKE_KEY,
  TOOLBOX_OPENED,
  BASIN_OILED,
  SILAS_FLINT,
  LAMP_LIT,
  SILAS_AFTER_LIT,
  SILAS_IDLE,
  SILAS_HAS_KEY,
  EXAMINE,
  REFUSALS,
} from './dialogue.js';

/** The hotspot whose rectangle holds (x, y), or null. */
export function hotspotAt(x, y) {
  for (const [id, rect] of Object.entries(HOTSPOTS)) {
    if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) return id;
  }
  return null;
}

/** The inventory item whose strip slot holds (x, y), or null. */
export function inventoryItemAt(state, x, y, layout) {
  for (let index = 0; index < state.inventory.length; index += 1) {
    const slot = {
      x: layout.left + index * (layout.slot + layout.gap),
      y: layout.top + (layout.height - layout.slot) / 2,
      w: layout.slot,
      h: layout.slot,
    };
    if (x >= slot.x && x < slot.x + slot.w && y >= slot.y && y < slot.y + slot.h) {
      return state.inventory[index];
    }
  }
  return null;
}

function say(state, lines) {
  openDialogue(state, lines);
}

/** The game is won: the beam is out and the end screen is up. */
export function isWon(state) {
  return state.flags.won;
}

function useToolbox(state) {
  const flags = state.flags;
  if (flags.toolboxOpen) {
    say(state, [EXAMINE.toolboxOpen]);
    return { sound: 'talk' };
  }
  const offered = state.selected;
  if (offered === ITEM_KEY || (offered === null && hasItem(state, ITEM_KEY))) {
    flags.toolboxOpen = true;
    flags.hasRags = true;
    addItem(state, ITEM_RAGS);
    state.selected = null;
    say(state, TOOLBOX_OPENED);
    return { sound: 'unlock' };
  }
  if (offered !== null) {
    say(state, [REFUSALS.wrongItem]);
    return { sound: 'error' };
  }
  say(state, [REFUSALS.toolboxNoKey]);
  return { sound: 'error' };
}

function useBurner(state) {
  const flags = state.flags;
  if (flags.lampLit) {
    say(state, [EXAMINE.burnerLit]);
    return { sound: 'talk' };
  }
  const offered = state.selected;
  if (!flags.basinOiled) {
    if (offered === ITEM_RAGS || (offered === null && hasItem(state, ITEM_RAGS))) {
      flags.basinOiled = true;
      removeItem(state, ITEM_RAGS);
      state.selected = null;
      say(state, BASIN_OILED);
      return { sound: 'place' };
    }
    if (offered !== null) {
      say(state, [REFUSALS.wrongItem]);
      return { sound: 'error' };
    }
    say(state, [EXAMINE.burnerDry]);
    return { sound: 'talk' };
  }
  if (offered === ITEM_FLINT || (offered === null && hasItem(state, ITEM_FLINT))) {
    flags.lampLit = true;
    state.selected = null;
    say(state, LAMP_LIT);
    return { sound: 'ignite' };
  }
  if (offered !== null) {
    say(state, [REFUSALS.wrongItem]);
    return { sound: 'error' };
  }
  say(state, [REFUSALS.burnerNoFlint]);
  return { sound: 'error' };
}

function useSilas(state) {
  const flags = state.flags;
  if (!flags.metSilas) {
    flags.metSilas = true;
    flags.keyVisible = true;
    say(state, SILAS_FIRST);
    return { sound: 'talk' };
  }
  if (!flags.hasKey) {
    flags.hasKey = true;
    addItem(state, ITEM_KEY);
    say(state, TAKE_KEY);
    return { sound: 'pickup' };
  }
  if (!flags.hasFlint && flags.basinOiled && flags.toolboxOpen) {
    flags.hasFlint = true;
    addItem(state, ITEM_FLINT);
    say(state, SILAS_FLINT);
    return { sound: 'pickup' };
  }
  if (flags.lampLit) {
    say(state, SILAS_AFTER_LIT);
    return { sound: 'talk' };
  }
  if (flags.hasKey && !flags.toolboxOpen) {
    say(state, SILAS_HAS_KEY);
    return { sound: 'talk' };
  }
  say(state, SILAS_IDLE);
  return { sound: 'talk' };
}

function useLever(state) {
  const flags = state.flags;
  if (flags.lampLit) {
    flags.leverPulled = true;
    flags.won = true;
    closeDialogue(state);
    state.screen = SCREEN_END;
    return { sound: 'beam' };
  }
  say(state, [REFUSALS.leverDark]);
  return { sound: 'error' };
}

const EXAMINE_BY_HOTSPOT = {
  logbook: EXAMINE.logbook,
  window: EXAMINE.window,
  door: EXAMINE.door,
};

/**
 * Click a hotspot. A held inventory item is offered to it first; anything the
 * hotspot cannot use is refused with a line. Returns the sound to play.
 */
export function clickHotspot(state, id) {
  if (state.selected !== null && id !== 'toolbox' && id !== 'burner') {
    say(state, [REFUSALS.wrongItem]);
    return { sound: 'error' };
  }
  switch (id) {
    case 'toolbox':
      return useToolbox(state);
    case 'burner':
      return useBurner(state);
    case 'silas':
      return useSilas(state);
    case 'lever':
      return useLever(state);
    default: {
      const line = EXAMINE_BY_HOTSPOT[id];
      if (line) say(state, [line]);
      return { sound: 'talk' };
    }
  }
}

/** Advance the world by `dt` seconds: the clock, the typewriter, the beam. */
export function tick(state, dt) {
  state.elapsed += dt;
  typeDialogue(state, dt, TYPEWRITER_CPS);
  if (state.flags.won) {
    // Sweep up-left, out through the sea window.
    state.beamAngle = -2.2 + Math.sin(state.elapsed * 0.35) * BEAM_SWEEP;
  }
}

/** Start a fresh playthrough from the title screen. */
export function resetGame(state) {
  const fresh = {
    screen: SCREEN_PLAY,
    flags: {
      metSilas: false,
      keyVisible: false,
      hasKey: false,
      toolboxOpen: false,
      hasRags: false,
      basinOiled: false,
      hasFlint: false,
      lampLit: false,
      leverPulled: false,
      won: false,
    },
    inventory: [],
    selected: null,
    dialogue: { lines: [], index: 0, shown: 0, open: false },
    hovered: null,
    focused: 'toolbox',
    cursor: { x: 640, y: 360, inside: false },
    beamAngle: -2.2,
    elapsed: 0,
    muted: state.muted,
  };
  Object.assign(state, fresh);
}

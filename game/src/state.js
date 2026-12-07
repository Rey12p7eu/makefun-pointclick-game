// The game's state, with no drawing and no browser in it: the screen the game
// is on, the puzzle flags Silas's memory reads, the inventory, the dialogue
// queue and the pointer. Pure data; world.js moves it, render.js paints it.

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh game: the lamp dark, Silas asleep on his stool, nothing carried. */
export function createGameState() {
  return {
    screen: SCREEN_TITLE,
    // Puzzle flags, in the order the chain sets them.
    flags: {
      metSilas: false, // Silas has been spoken to once.
      keyVisible: false, // the Brass Key hangs where it can be taken.
      hasKey: false, // the Brass Key is carried.
      toolboxOpen: false, // the Locked Toolbox stands open.
      hasRags: false, // the Oiled Rags are carried.
      basinOiled: false, // the rags lie in the Lantern Burner.
      hasFlint: false, // the Flint Striker is carried.
      lampLit: false, // the lamp burns amber.
      leverPulled: false, // the Clockwork Crank has been turned.
      won: false, // the beam cuts the fog.
    },
    inventory: [], // item ids, in the order they were picked up.
    selected: null, // the inventory item held ready to use, or null.
    dialogue: {
      lines: [], // { speaker, text } waiting to be shown.
      index: 0, // which line is on screen.
      shown: 0, // characters of the current line already typed out.
      open: false, // whether the dialogue box is drawn.
    },
    hovered: null, // hotspot id under the pointer, or null.
    focused: 'toolbox', // hotspot id the keyboard is pointing at.
    cursor: { x: 640, y: 360, inside: false }, // pointer, in logical coords.
    beamAngle: -2.2, // radians, where the ending beam points (up-left, out the window).
    elapsed: 0, // seconds since the scene began; drives flame and sea.
    muted: false,
  };
}

/** The dialogue box is showing a line. */
export function dialogueOpen(state) {
  return state.dialogue.open;
}

/** The line on screen right now, or null when no dialogue is open. */
export function currentLine(state) {
  if (!state.dialogue.open) return null;
  return state.dialogue.lines[state.dialogue.index] ?? null;
}

/** Open the box on a fresh queue of lines. */
export function openDialogue(state, lines) {
  state.dialogue.lines = lines;
  state.dialogue.index = 0;
  state.dialogue.shown = 0;
  state.dialogue.open = lines.length > 0;
}

/** Close the box and drop the queue. */
export function closeDialogue(state) {
  state.dialogue.lines = [];
  state.dialogue.index = 0;
  state.dialogue.shown = 0;
  state.dialogue.open = false;
}

/**
 * Advance the dialogue one click: finish the line being typed, then move to the
 * next line, then close the box. Returns true when a line was still showing
 * after the click (so the click is spent on dialogue, not on the scene).
 */
export function advanceDialogue(state) {
  if (!state.dialogue.open) return false;
  const line = state.dialogue.lines[state.dialogue.index];
  if (line && state.dialogue.shown < line.text.length) {
    state.dialogue.shown = line.text.length;
    return true;
  }
  state.dialogue.index += 1;
  state.dialogue.shown = 0;
  if (state.dialogue.index >= state.dialogue.lines.length) closeDialogue(state);
  return state.dialogue.open;
}

/** Type the current line forward by `dt` seconds of play. */
export function typeDialogue(state, dt, cps) {
  if (!state.dialogue.open) return;
  const line = state.dialogue.lines[state.dialogue.index];
  if (!line) return;
  state.dialogue.shown = Math.min(line.text.length, state.dialogue.shown + dt * cps);
}

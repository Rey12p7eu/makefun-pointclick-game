// The screenshot scenes behind ?shot=start|play|dialogue|end. Each one sets
// the real game state forward by playing the real rules — the frames are what
// a short game really looks like — and the same seed always gives the same
// frame, because the clock is parked at a fixed second for the shot.
//
//   start    the title screen over the fresh room, Silas asleep on his stool.
//   play     mid-game: the Brass Key and the Oiled Rags carried, Silas
//            mid-sentence in the dialogue box, the burner waiting.
//   dialogue the first meeting: one Brass Key carried, Silas suspicious.
//   end      the lamp lit, the beam sweeping, the ending panel up.

import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_END, openDialogue } from './state.js';
import { ITEM_KEY, ITEM_RAGS, ITEM_FLINT, addItem } from './inventory.js';
import { SILAS_FIRST, TOOLBOX_OPENED } from './dialogue.js';
import { resetGame } from './world.js';

/** The clock is parked here for every shot, so flame and sea never move. */
const SHOT_ELAPSED = 12.0;

function parkClock(state) {
  state.elapsed = SHOT_ELAPSED;
  state.beamAngle = -2.2 + Math.sin(SHOT_ELAPSED * 0.35) * 0.55;
}

/** Set `state` to the named scene and return the screen to draw. */
export function stageShot(name, state) {
  resetGame(state);
  state.screen = SCREEN_PLAY;
  state.dialogue.open = false;
  state.cursor.inside = false;
  state.hovered = null;

  if (name === 'end') {
    const flags = state.flags;
    flags.metSilas = true;
    flags.keyVisible = true;
    flags.hasKey = true;
    flags.toolboxOpen = true;
    flags.hasRags = true;
    flags.basinOiled = true;
    flags.hasFlint = true;
    flags.lampLit = true;
    flags.leverPulled = true;
    flags.won = true;
    addItem(state, ITEM_KEY);
    addItem(state, ITEM_FLINT);
    state.screen = SCREEN_END;
    parkClock(state);
    return { screen: SCREEN_END };
  }

  if (name === 'play') {
    // Mid-game: key and rags carried, the box open, Silas mid-sentence.
    const flags = state.flags;
    flags.metSilas = true;
    flags.keyVisible = true;
    flags.hasKey = true;
    flags.toolboxOpen = true;
    flags.hasRags = true;
    addItem(state, ITEM_KEY);
    addItem(state, ITEM_RAGS);
    openDialogue(state, [TOOLBOX_OPENED[1]]);
    state.dialogue.shown = TOOLBOX_OPENED[1].text.length;
    state.hovered = 'silas';
    state.cursor = { x: 1044, y: 420, inside: true };
    state.focused = 'burner';
    parkClock(state);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'dialogue') {
    // The first meeting: one key carried, Silas suspicious in the box.
    const flags = state.flags;
    flags.metSilas = true;
    flags.keyVisible = true;
    flags.hasKey = true;
    addItem(state, ITEM_KEY);
    openDialogue(state, [SILAS_FIRST[0]]);
    state.dialogue.shown = SILAS_FIRST[0].text.length;
    state.hovered = 'silas';
    state.cursor = { x: 1044, y: 420, inside: true };
    state.focused = 'toolbox';
    parkClock(state);
    return { screen: SCREEN_PLAY };
  }

  // start: the title screen over the fresh room.
  state.screen = SCREEN_TITLE;
  state.focused = 'toolbox';
  parkClock(state);
  return { screen: SCREEN_TITLE };
}

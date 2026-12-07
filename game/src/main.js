// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and end (won). Dialogue is an overlay on
// play: while it is open, clicks and keys belong to it.
//
// ?seed=N fixes the ambient pattern. ?shot=start|play|dialogue|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { FIELD, INVENTORY, STEP, FOCUS_ORDER, HOTSPOTS } from './config.js';
import { createGameState, SCREEN_TITLE, SCREEN_PLAY, SCREEN_END, advanceDialogue, dialogueOpen } from './state.js';
import { clickHotspot, hotspotAt, inventoryItemAt, tick, resetGame } from './world.js';
import { toggleSelect } from './inventory.js';
import { createInput, KEY_CONFIRM, KEY_CLOSE, KEY_FOCUS_NEXT, KEY_FOCUS_PREV, KEY_MUTE } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261207;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas, seed);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

/** Paint the staged scene twice, then tell the screenshot runner it is ready. */
function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function startPlay() {
    resetGame(state);
    announce('Playing. Click things to look at them, talk to Silas, and light the lamp.');
  }

  function cycleFocus(step) {
    const at = FOCUS_ORDER.indexOf(state.focused);
    const next = FOCUS_ORDER[(at + step + FOCUS_ORDER.length) % FOCUS_ORDER.length];
    state.focused = next;
    state.hovered = next;
    const rect = HOTSPOTS[next];
    state.cursor = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2, inside: true };
    announce(`${rect.label}. Press Enter to use it.`);
  }

  function activateFocused() {
    if (state.screen === SCREEN_TITLE) {
      startPlay();
      return;
    }
    if (state.screen === SCREEN_END) {
      state.screen = SCREEN_TITLE;
      announce('The Salt-Gilded Wick. Click to begin.');
      return;
    }
    if (dialogueOpen(state)) {
      advanceDialogue(state);
      return;
    }
    const event = clickHotspot(state, state.focused);
    audio.play(event.sound);
  }

  function onKey(action) {
    if (action === KEY_MUTE) {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      return;
    }
    if (action === KEY_CLOSE) {
      if (dialogueOpen(state)) {
        advanceDialogue(state);
      } else if (state.selected !== null) {
        state.selected = null;
      }
      return;
    }
    if (action === KEY_FOCUS_NEXT) {
      if (state.screen === SCREEN_PLAY) cycleFocus(1);
      return;
    }
    if (action === KEY_FOCUS_PREV) {
      if (state.screen === SCREEN_PLAY) cycleFocus(-1);
      return;
    }
    if (action === KEY_CONFIRM) activateFocused();
  }

  function onMove(clientX, clientY) {
    const point = renderer.toLogical(clientX, clientY);
    const inside = point.x >= 0 && point.x < FIELD.width && point.y >= 0 && point.y < FIELD.height;
    state.cursor = { x: point.x, y: point.y, inside };
    if (!inside) {
      state.hovered = null;
      return;
    }
    state.hovered = hotspotAt(point.x, point.y);
    if (state.hovered !== null) state.focused = state.hovered;
  }

  function onClick(clientX, clientY) {
    const point = renderer.toLogical(clientX, clientY);
    if (point.x < 0 || point.x >= FIELD.width || point.y < 0 || point.y >= FIELD.height) return;
    state.cursor = { x: point.x, y: point.y, inside: true };
    if (state.screen === SCREEN_TITLE) {
      audio.play('click');
      startPlay();
      return;
    }
    if (state.screen === SCREEN_END) {
      audio.play('click');
      state.screen = SCREEN_TITLE;
      announce('The Salt-Gilded Wick. Click to begin.');
      return;
    }
    if (dialogueOpen(state)) {
      advanceDialogue(state);
      audio.play('click');
      return;
    }
    // The inventory strip: pick an item up to use, or put it back.
    if (point.y >= INVENTORY.top) {
      const item = inventoryItemAt(state, point.x, point.y, INVENTORY);
      if (item !== null) {
        toggleSelect(state, item);
        audio.play('click');
      }
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot === null) {
      state.selected = null;
      return;
    }
    const event = clickHotspot(state, hotspot);
    audio.play(event.sound);
  }

  createInput(canvas, { onMove, onClick, onKey });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    // The clock runs on every screen: the title's pulse, the sea and the
    // flame behind it, and the ending beam's sweep all move with it.
    while (accumulator >= STEP) {
      tick(state, STEP);
      accumulator -= STEP;
    }
    renderer.draw(state);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('The Salt-Gilded Wick. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

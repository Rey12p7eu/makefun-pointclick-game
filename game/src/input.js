// Keyboard and pointer input. The pointer's position is tracked every move
// (the renderer turns it into logical coordinates for hover and clicks); the
// one-shot presses are handed to the loop as named actions, so a press between
// two frames is never lost and never counted twice.

export const KEY_CONFIRM = 'confirm';
export const KEY_CLOSE = 'close';
export const KEY_FOCUS_NEXT = 'focus-next';
export const KEY_FOCUS_PREV = 'focus-prev';
export const KEY_MUTE = 'mute';

const CONFIRM_KEYS = new Set(['Enter', 'Space']);
const CLOSE_KEYS = new Set(['Escape']);
const NEXT_KEYS = new Set(['Tab', 'ArrowRight', 'ArrowDown']);
const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp']);
const MUTE_KEYS = new Set(['KeyM']);

/**
 * Wire the canvas and the window. `handlers` gets onMove(x, y) in CSS pixels,
 * onClick(x, y) in CSS pixels, and onKey(action) for each named key press.
 */
export function createInput(canvas, handlers) {
  window.addEventListener('pointermove', (event) => {
    handlers.onMove(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerdown', (event) => {
    handlers.onClick(event.clientX, event.clientY);
  });
  window.addEventListener('keydown', (event) => {
    if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) handlers.onKey(KEY_CONFIRM);
    } else if (CLOSE_KEYS.has(event.code)) {
      if (!event.repeat) handlers.onKey(KEY_CLOSE);
    } else if (NEXT_KEYS.has(event.code)) {
      if (!event.repeat) handlers.onKey(event.shiftKey ? KEY_FOCUS_PREV : KEY_FOCUS_NEXT);
    } else if (PREV_KEYS.has(event.code)) {
      if (!event.repeat) handlers.onKey(KEY_FOCUS_PREV);
    } else if (MUTE_KEYS.has(event.code)) {
      if (!event.repeat) handlers.onKey(KEY_MUTE);
    } else {
      return;
    }
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    handlers.onMove(-1, -1);
  });
  return {};
}

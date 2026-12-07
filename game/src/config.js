// Every tuning number, colour and layout rect in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The inventory strip at the bottom of the screen, always visible. */
export const INVENTORY = { top: 648, height: 72, slot: 56, gap: 14, left: 24 };

/** The dialogue box sits just above the inventory strip. */
export const DIALOGUE = { left: 40, right: 1240, top: 508, bottom: 640 };

/** Typewriter speed, characters per second. A click shows the line at once. */
export const TYPEWRITER_CPS = 55;

/** How far the ending beam sweeps, in radians, either side of straight up-left. */
export const BEAM_SWEEP = 0.55;

export const PALETTE = {
  // Dusk navy, sea slate, brass ochre, sunset crimson, shadow black.
  navy: '#1B263B',
  slate: '#415A77',
  ochre: '#E0A96D',
  crimson: '#C1121F',
  shadow: '#0D1B2A',
  // Derived shades of the same hues, for depth without new colours.
  wall: '#16233A',
  floor: '#1E2C46',
  floorLine: '#0D1B2A',
  brassDark: '#8A6A3F',
  brassLight: '#F2C98F',
  flame: '#F5B942',
  flameCore: '#FFE9A8',
  seaDeep: '#22344F',
  skyTop: '#0D1B2A',
  skyMid: '#1B263B',
  horizon: '#7E2A33',
  panel: '#101C2E',
  panelEdge: '#E0A96D',
  text: '#F3EAD8',
  muted: '#9FB0C6',
  skin: '#D9A06B',
  beard: '#EDE6D6',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspot rectangles in logical coordinates, in keyboard-focus order. */
export const HOTSPOTS = {
  toolbox: { x: 128, y: 478, w: 172, h: 122, label: 'Locked Toolbox', marker: { x: 214, y: 500 } },
  burner: { x: 556, y: 396, w: 208, h: 96, label: 'Lantern Burner', marker: { x: 660, y: 420 } },
  silas: { x: 946, y: 326, w: 196, h: 296, label: 'Old Silas', marker: { x: 1044, y: 380 } },
  lever: { x: 1168, y: 372, w: 96, h: 188, label: 'Clockwork Crank', marker: { x: 1216, y: 400 } },
  logbook: { x: 826, y: 496, w: 104, h: 84, label: "Keeper's Logbook", marker: { x: 878, y: 516 } },
  window: { x: 140, y: 48, w: 322, h: 332, label: 'Sea Window', marker: { x: 301, y: 80 } },
  door: { x: 14, y: 356, w: 98, h: 236, label: 'Stair Door', marker: { x: 63, y: 392 } },
};

/** The order Tab and the arrow keys cycle through the hotspots. */
export const FOCUS_ORDER = ['toolbox', 'burner', 'silas', 'lever', 'logbook', 'window', 'door'];

/** Where the lamp lens sits, and where its beam leaves from. */
export const LAMP = { x: 660, y: 208, lensR: 108, hubX: 660, hubY: 208 };

/** Where Silas sits, for the cursor staging and the talk blips. */
export const SILAS = { x: 1044, y: 470 };

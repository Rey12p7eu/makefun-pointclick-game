// Drawing only: the game's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin
// filled with the backdrop colour. Every picture is drawn from flat shapes in
// the game's dusk palette — woodblock-print lines, hard shadows, and the only
// glow the amber of the lamp itself. Nothing here reads the network or the
// clock: every wobble comes from state.elapsed, so a fixed elapsed paints a
// fixed frame.

import { FIELD, INVENTORY, DIALOGUE, PALETTE, FONT, FONT_UI, HOTSPOTS, LAMP } from './config.js';
import { createRandom } from './random.js';
import { SCREEN_TITLE, SCREEN_END, currentLine } from './state.js';
import { ITEMS, slotRect } from './inventory.js';
import { ENDING, TITLE } from './dialogue.js';

const STRIP = INVENTORY;

export function createRenderer(canvas, seed) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();
  // The gulls' places come from the seed, so the same seed paints the same sky.
  const ambient = createRandom(seed ?? 7);
  const gulls = [0, 1, 2].map(() => ({ x: 180 + ambient() * 240, y: 90 + ambient() * 80 }));

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** CSS-pixel pointer position into logical playfield coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x / (window.devicePixelRatio || 1)) / (view.scale / (window.devicePixelRatio || 1)),
      y: (clientY - rect.top - view.y / (window.devicePixelRatio || 1)) / (view.scale / (window.devicePixelRatio || 1)),
    };
  }

  function font(size, family) {
    const key = `${size}|${family}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${family}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align, family) {
    context.font = font(size, family || FONT);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function rect(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function circle(x, y, r, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }

  function poly(points, color) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) context.lineTo(points[i][0], points[i][1]);
    context.closePath();
    context.fill();
  }

  function strokePoly(points, color, width) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) context.lineTo(points[i][0], points[i][1]);
    context.stroke();
  }

  /** Wrap text to lines that fit `maxWidth`, measured in the given font. */
  function wrap(value, maxWidth, size, family) {
    context.font = font(size, family || FONT);
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line === '' ? word : `${line} ${word}`;
      if (context.measureText(trial).width <= maxWidth || line === '') line = trial;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  // ---- the room ----------------------------------------------------------

  function drawWall() {
    rect(0, 0, FIELD.width, 520, PALETTE.wall);
    context.fillStyle = PALETTE.shadow;
    for (let x = 64; x < FIELD.width; x += 64) context.fillRect(x, 0, 2, 520);
    rect(0, 500, FIELD.width, 20, PALETTE.shadow);
    // Floor: planks with hard seams.
    rect(0, 520, FIELD.width, 128, PALETTE.floor);
    context.fillStyle = PALETTE.floorLine;
    for (const y of [552, 584, 616]) context.fillRect(0, y, FIELD.width, 2);
    for (let x = 96; x < FIELD.width; x += 192) {
      context.fillRect(x, 520, 2, 32);
      context.fillRect(x + 96, 552, 2, 32);
      context.fillRect(x, 584, 2, 32);
      context.fillRect(x + 96, 616, 2, 32);
    }
  }

  function drawWindow(state) {
    const arch = () => {
      context.beginPath();
      context.moveTo(140, 380);
      context.lineTo(140, 150);
      context.arc(301, 150, 161, Math.PI, 0);
      context.lineTo(462, 380);
      context.closePath();
    };
    context.save();
    arch();
    context.clip();
    const sky = context.createLinearGradient(0, 48, 0, 380);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(0.8, PALETTE.horizon);
    sky.addColorStop(1, PALETTE.crimson);
    context.fillStyle = sky;
    context.fillRect(140, 48, 322, 332);
    // The setting sun, half sunk in the sea.
    circle(301, 336, 46, PALETTE.ochre);
    circle(301, 336, 34, PALETTE.flame);
    // The sea, banded with wave strokes.
    rect(140, 300, 322, 80, PALETTE.seaDeep);
    context.strokeStyle = PALETTE.slate;
    context.lineWidth = 3;
    for (const [y, x0, x1] of [[316, 170, 260], [332, 300, 420], [350, 180, 320], [366, 330, 440]]) {
      context.beginPath();
      context.moveTo(x0, y);
      context.quadraticCurveTo((x0 + x1) / 2, y - 6, x1, y);
      context.stroke();
    }
    // Cliffs, black against the dusk.
    poly([[140, 380], [140, 300], [196, 246], [238, 300], [238, 380]], PALETTE.shadow);
    poly([[462, 380], [462, 312], [414, 262], [384, 312], [384, 380]], PALETTE.shadow);
    // Gulls, where the seed put them.
    context.strokeStyle = PALETTE.text;
    context.lineWidth = 2;
    for (const gull of gulls) {
      context.beginPath();
      context.moveTo(gull.x - 8, gull.y);
      context.quadraticCurveTo(gull.x, gull.y - 6, gull.x, gull.y);
      context.quadraticCurveTo(gull.x, gull.y - 6, gull.x + 8, gull.y);
      context.stroke();
    }
    context.restore();
    // The brass frame and its cross bars.
    arch();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 10;
    context.stroke();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(301, 48);
    context.lineTo(301, 380);
    context.moveTo(140, 240);
    context.lineTo(462, 240);
    context.stroke();
  }

  function drawDoor() {
    rect(14, 356, 98, 236, PALETTE.floor);
    context.fillStyle = PALETTE.shadow;
    for (const x of [38, 62, 86]) context.fillRect(x, 356, 2, 236);
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 6;
    context.strokeRect(14, 356, 98, 236);
    circle(96, 480, 6, PALETTE.ochre);
    rect(44, 400, 38, 18, PALETTE.brassDark);
  }

  function drawToolbox(state) {
    const open = state.flags.toolboxOpen;
    // Body: a brass-bound chest on the floor.
    rect(128, 508, 172, 92, PALETTE.brassDark);
    rect(136, 516, 156, 76, '#3A2E1E');
    context.fillStyle = PALETTE.ochre;
    context.fillRect(150, 508, 8, 92);
    context.fillRect(270, 508, 8, 92);
    if (open) {
      // Lid thrown back, rags gone from inside.
      poly([[128, 508], [108, 452], [172, 436], [196, 492]], PALETTE.brassDark);
      poly([[136, 500], [124, 460], [168, 448], [182, 488]], '#3A2E1E');
      rect(150, 524, 128, 40, PALETTE.shadow);
      strokePoly([[170, 540], [200, 528], [230, 542], [258, 530]], PALETTE.muted, 3);
    } else {
      // Closed lid with the gull-wing keyhole.
      poly([[128, 508], [140, 478], [288, 478], [300, 508]], PALETTE.brassDark);
      poly([[140, 500], [150, 484], [278, 484], [288, 500]], '#3A2E1E');
      circle(214, 524, 9, PALETTE.shadow);
      rect(211, 528, 6, 14, PALETTE.shadow);
      circle(214, 524, 3, PALETTE.ochre);
    }
  }

  function drawLogbook() {
    // A crate with the keeper's logbook open on top.
    rect(826, 528, 104, 64, '#3A2E1E');
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 4;
    context.strokeRect(826, 528, 104, 64);
    context.beginPath();
    context.moveTo(826, 528);
    context.lineTo(930, 592);
    context.moveTo(930, 528);
    context.lineTo(826, 592);
    context.stroke();
    poly([[838, 522], [878, 506], [878, 524], [838, 538]], PALETTE.beard);
    poly([[918, 522], [878, 506], [878, 524], [918, 538]], PALETTE.beard);
    context.strokeStyle = PALETTE.muted;
    context.lineWidth = 1;
    for (const y of [516, 522, 528]) {
      context.beginPath();
      context.moveTo(846, y);
      context.lineTo(872, y - 4);
      context.stroke();
    }
  }

  function drawLamp(state) {
    const lit = state.flags.lampLit;
    const t = state.elapsed;
    // Prism above the housing: the crank turns it.
    context.save();
    context.translate(LAMP.x, 78);
    context.rotate(lit ? Math.sin(t * 0.4) * 0.12 : 0);
    poly([[-16, 0], [0, -18], [16, 0], [0, 18]], PALETTE.brassDark);
    poly([[-8, 0], [0, -9], [8, 0], [0, 9]], lit ? PALETTE.flame : PALETTE.slate);
    context.restore();
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(LAMP.x - 4, 96, 8, 26);
    // The brass housing ring around the great lens.
    circle(LAMP.x, LAMP.y, LAMP.lensR + 16, PALETTE.brassDark);
    circle(LAMP.x, LAMP.y, LAMP.lensR + 8, PALETTE.ochre);
    if (lit) {
      const glow = context.createRadialGradient(LAMP.x, LAMP.y, 10, LAMP.x, LAMP.y, LAMP.lensR + 90);
      glow.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
      glow.addColorStop(0.4, 'rgba(245, 185, 66, 0.45)');
      glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
      context.fillStyle = glow;
      context.beginPath();
      context.arc(LAMP.x, LAMP.y, LAMP.lensR + 90, 0, Math.PI * 2);
      context.fill();
      circle(LAMP.x, LAMP.y, LAMP.lensR, PALETTE.flame);
    } else {
      circle(LAMP.x, LAMP.y, LAMP.lensR, PALETTE.seaDeep);
    }
    // Fresnel rings.
    context.strokeStyle = lit ? 'rgba(13, 27, 42, 0.55)' : PALETTE.slate;
    context.lineWidth = 5;
    for (const r of [92, 70, 48, 26]) {
      context.beginPath();
      context.arc(LAMP.x, LAMP.y, r, 0, Math.PI * 2);
      context.stroke();
    }
    circle(LAMP.x, LAMP.y, 12, lit ? PALETTE.flameCore : PALETTE.brassDark);
    // The pipe down to the burner.
    rect(LAMP.x - 10, LAMP.y + LAMP.lensR + 8, 20, 62, PALETTE.brassDark);
    // The burner bowl on its pedestal.
    rect(618, 470, 84, 50, PALETTE.brassDark);
    poly([[556, 396], [764, 396], [736, 470], [584, 470]], PALETTE.brassDark);
    context.fillStyle = PALETTE.ochre;
    context.beginPath();
    context.ellipse(LAMP.x, 398, 104, 12, 0, 0, Math.PI * 2);
    context.fill();
    if (state.flags.basinOiled && !lit) {
      context.fillStyle = '#241C12';
      context.beginPath();
      context.ellipse(LAMP.x, 398, 82, 8, 0, 0, Math.PI * 2);
      context.fill();
    }
    if (lit) {
      // The flame: a teardrop that wobbles with the clock, amber and only amber.
      const flick = Math.sin(t * 7) * 3;
      const height = 48 + Math.sin(t * 9) * 4;
      context.fillStyle = PALETTE.flame;
      context.beginPath();
      context.moveTo(LAMP.x - 16, 398);
      context.quadraticCurveTo(LAMP.x - 20, 372, LAMP.x + flick, 398 - height);
      context.quadraticCurveTo(LAMP.x + 20, 372, LAMP.x + 16, 398);
      context.closePath();
      context.fill();
      context.fillStyle = PALETTE.flameCore;
      context.beginPath();
      context.moveTo(LAMP.x - 8, 398);
      context.quadraticCurveTo(LAMP.x - 10, 380, LAMP.x + flick * 0.5, 398 - height * 0.55);
      context.quadraticCurveTo(LAMP.x + 10, 380, LAMP.x + 8, 398);
      context.closePath();
      context.fill();
    }
  }

  function drawBeam(state) {
    // The winning beam: a wedge of amber out of the lens, sweeping the dusk.
    const angle = state.beamAngle;
    const spread = 0.13;
    const len = 980;
    const x0 = LAMP.x;
    const y0 = LAMP.y;
    const x1 = x0 + Math.cos(angle - spread) * len;
    const y1 = y0 + Math.sin(angle - spread) * len;
    const x2 = x0 + Math.cos(angle + spread) * len;
    const y2 = y0 + Math.sin(angle + spread) * len;
    const grad = context.createLinearGradient(x0, y0, (x1 + x2) / 2, (y1 + y2) / 2);
    grad.addColorStop(0, 'rgba(255, 233, 168, 0.75)');
    grad.addColorStop(1, 'rgba(245, 185, 66, 0)');
    context.fillStyle = grad;
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.lineTo(x2, y2);
    context.closePath();
    context.fill();
    context.strokeStyle = 'rgba(255, 233, 168, 0.8)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x0 + Math.cos(angle) * len, y0 + Math.sin(angle) * len);
    context.stroke();
  }

  function drawSilas(state) {
    const t = state.elapsed;
    const cx = 1044;
    // Stool.
    rect(cx - 44, 566, 88, 12, '#3A2E1E');
    rect(cx - 36, 578, 10, 44, '#3A2E1E');
    rect(cx + 26, 578, 10, 44, '#3A2E1E');
    // Legs and boots.
    poly([[cx - 52, 520], [cx - 8, 520], [cx - 4, 596], [cx - 56, 596]], PALETTE.shadow);
    poly([[cx + 8, 520], [cx + 52, 520], [cx + 56, 596], [cx + 4, 596]], PALETTE.shadow);
    rect(cx - 62, 592, 56, 18, PALETTE.shadow);
    rect(cx + 6, 592, 56, 18, PALETTE.shadow);
    // The great navy coat, wide as a barrel.
    poly([[cx - 62, 430], [cx + 62, 430], [cx + 84, 560], [cx - 84, 560]], PALETTE.navy);
    context.strokeStyle = PALETTE.slate;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx - 62, 430);
    context.lineTo(cx - 84, 560);
    context.moveTo(cx + 62, 430);
    context.lineTo(cx + 84, 560);
    context.stroke();
    // Brass buttons down the front.
    for (const y of [452, 482, 512, 542]) circle(cx, y, 4, PALETTE.ochre);
    // One arm resting on his knee.
    context.strokeStyle = PALETTE.navy;
    context.lineWidth = 20;
    context.beginPath();
    context.moveTo(cx - 58, 446);
    context.lineTo(cx - 92, 520);
    context.stroke();
    circle(cx - 92, 520, 10, PALETTE.skin);
    // Head, beard and flat cap.
    circle(cx, 384, 36, PALETTE.skin);
    poly([[cx - 30, 396], [cx + 30, 396], [cx + 8, 500], [cx - 8, 500]], PALETTE.beard);
    circle(cx, 396, 30, PALETTE.beard);
    context.fillStyle = PALETTE.skin;
    context.beginPath();
    context.arc(cx, 384, 30, Math.PI * 1.08, Math.PI * 1.92);
    context.fill();
    // Nose, brows, eyes.
    poly([[cx - 4, 386], [cx + 6, 396], [cx - 4, 400]], PALETTE.skin);
    context.strokeStyle = PALETTE.shadow;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx - 22, 372);
    context.lineTo(cx - 6, 374);
    context.moveTo(cx + 6, 374);
    context.lineTo(cx + 22, 372);
    context.stroke();
    circle(cx - 14, 382, 2.5, PALETTE.shadow);
    circle(cx + 14, 382, 2.5, PALETTE.shadow);
    // Flat cap.
    context.fillStyle = PALETTE.shadow;
    context.beginPath();
    context.arc(cx, 360, 34, Math.PI, 0);
    context.fill();
    rect(cx - 36, 356, 72, 8, PALETTE.shadow);
    rect(cx - 40, 362, 80, 5, PALETTE.slate);
    // The pipe, with smoke curling up.
    context.strokeStyle = '#241C12';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(cx + 26, 404);
    context.lineTo(cx + 44, 398);
    context.stroke();
    context.fillStyle = 'rgba(237, 230, 214, 0.5)';
    for (let i = 0; i < 3; i += 1) {
      const rise = ((t * 12 + i * 22) % 66);
      context.beginPath();
      context.arc(cx + 46 + Math.sin(t * 2 + i * 2) * 6, 392 - rise, 4 + i, 0, Math.PI * 2);
      context.fill();
    }
    // The Brass Key, swinging from his coat until it is taken.
    if (state.flags.keyVisible && !state.flags.hasKey) {
      const sway = Math.sin(t * 1.4) * 3;
      context.strokeStyle = PALETTE.ochre;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(cx + 58 + sway, 470, 8, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(cx + 58 + sway, 478);
      context.lineTo(cx + 58 + sway, 500);
      context.moveTo(cx + 58 + sway, 492);
      context.lineTo(cx + 66 + sway, 492);
      context.moveTo(cx + 58 + sway, 499);
      context.lineTo(cx + 66 + sway, 499);
      context.stroke();
    }
    // Asleep after the first talk, until the key is lifted.
    if (state.flags.metSilas && !state.flags.hasKey) {
      context.fillStyle = PALETTE.muted;
      context.font = font(20, FONT_UI);
      context.textAlign = 'left';
      const drift = Math.sin(t * 1.2) * 4;
      context.fillText('z', cx + 44, 340 + drift);
      context.fillText('z', cx + 56, 326 - drift);
    }
  }

  function drawLever(state) {
    const lit = state.flags.lampLit;
    const cx = 1216;
    const cy = 430;
    // Wall plate and gear.
    rect(cx - 42, cy - 74, 84, 148, PALETTE.panel);
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 4;
    context.strokeRect(cx - 42, cy - 74, 84, 148);
    context.fillStyle = lit ? PALETTE.ochre : PALETTE.brassDark;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + (lit ? 0.2 : 0);
      context.save();
      context.translate(cx, cy);
      context.rotate(a);
      context.fillRect(-4, -46, 8, 14);
      context.restore();
    }
    circle(cx, cy, 34, lit ? PALETTE.ochre : PALETTE.brassDark);
    circle(cx, cy, 22, PALETTE.panel);
    circle(cx, cy, 8, PALETTE.brassLight);
    // The crank arm and its handle.
    const crankAngle = state.flags.leverPulled ? -0.7 : 0.9;
    const hx = cx + Math.cos(crankAngle) * 52;
    const hy = cy + Math.sin(crankAngle) * 52;
    context.strokeStyle = lit ? PALETTE.ochre : PALETTE.brassDark;
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(cx, cy);
    context.lineTo(hx, hy);
    context.stroke();
    circle(hx, hy, 10, PALETTE.brassLight);
    // Chain down to the floor.
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx, cy + 74);
    context.lineTo(cx, 560);
    context.stroke();
  }

  // ---- hotspots, inventory, dialogue -------------------------------------

  function drawMarkers(state) {
    const t = state.elapsed;
    let i = 0;
    for (const [id, rectDef] of Object.entries(HOTSPOTS)) {
      const usable =
        id !== 'door' && id !== 'window' && id !== 'logbook';
      const alpha = 0.45 + 0.35 * Math.sin(t * 2 + i * 1.1);
      context.save();
      context.globalAlpha = usable ? alpha : alpha * 0.5;
      context.translate(rectDef.marker.x, rectDef.marker.y);
      context.rotate(Math.PI / 4);
      context.fillStyle = PALETTE.ochre;
      context.fillRect(-6, -6, 12, 12);
      context.fillStyle = PALETTE.shadow;
      context.fillRect(-2.5, -2.5, 5, 5);
      context.restore();
      i += 1;
    }
  }

  function drawHotspotFrames(state) {
    if (state.focused && !state.dialogue.open) {
      const r = HOTSPOTS[state.focused];
      if (r) {
        context.strokeStyle = 'rgba(224, 169, 109, 0.75)';
        context.lineWidth = 2;
        context.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      }
    }
    if (state.hovered && !state.dialogue.open) {
      const r = HOTSPOTS[state.hovered];
      if (r) {
        context.strokeStyle = PALETTE.ochre;
        context.lineWidth = 2.5;
        context.setLineDash([7, 5]);
        context.strokeRect(r.x, r.y, r.w, r.h);
        context.setLineDash([]);
      }
    }
  }

  function drawItemIcon(shape, cx, cy, size) {
    const s = size / 40;
    context.save();
    context.translate(cx, cy);
    context.scale(s, s);
    if (shape === 'key') {
      context.strokeStyle = PALETTE.ochre;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(-8, -4, 8, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(-1, 1);
      context.lineTo(14, 14);
      context.moveTo(8, 8);
      context.lineTo(13, 4);
      context.moveTo(12, 12);
      context.lineTo(17, 8);
      context.stroke();
      context.strokeStyle = PALETTE.brassLight;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(-8, -4, 5, 0, Math.PI * 2);
      context.stroke();
    } else if (shape === 'rags') {
      context.fillStyle = '#6B5A3E';
      context.beginPath();
      context.roundRect(-16, -8, 32, 18, 4);
      context.fill();
      context.fillStyle = PALETTE.ochre;
      context.beginPath();
      context.roundRect(-16, -12, 32, 10, 4);
      context.fill();
      context.strokeStyle = PALETTE.shadow;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-8, -10);
      context.lineTo(-8, 8);
      context.moveTo(4, -10);
      context.lineTo(4, 8);
      context.stroke();
    } else if (shape === 'flint') {
      poly([[-14, 10], [-6, -12], [8, -14], [16, 6], [6, 14]], PALETTE.slate);
      context.strokeStyle = PALETTE.brassLight;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(2, 0, 12, -0.6, 1.4);
      context.stroke();
      context.fillStyle = PALETTE.flameCore;
      context.beginPath();
      context.arc(12, -8, 2, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawInventory(state) {
    rect(0, STRIP.top, FIELD.width, STRIP.height, PALETTE.shadow);
    rect(0, STRIP.top, FIELD.width, 2, PALETTE.brassDark);
    text('CARRIED', 24, STRIP.top + 26, 13, PALETTE.muted, 'left', FONT_UI);
    for (let index = 0; index < state.inventory.length; index += 1) {
      const id = state.inventory[index];
      const item = ITEMS[id];
      const slot = slotRect(state, index, STRIP);
      const selected = state.selected === id;
      const y = selected ? slot.y - 4 : slot.y;
      context.fillStyle = PALETTE.panel;
      context.beginPath();
      context.roundRect(slot.x, y, slot.w, slot.h, 6);
      context.fill();
      context.strokeStyle = selected ? PALETTE.ochre : PALETTE.brassDark;
      context.lineWidth = selected ? 3 : 2;
      context.beginPath();
      context.roundRect(slot.x, y, slot.w, slot.h, 6);
      context.stroke();
      drawItemIcon(item.shape, slot.x + slot.w / 2, y + slot.h / 2 - 4, 40);
      text(item.name, slot.x + slot.w / 2, y + slot.h + 13, 11, selected ? PALETTE.ochre : PALETTE.muted, 'center', FONT_UI);
    }
    if (state.inventory.length === 0) {
      text('Nothing carried yet — click Old Silas and mind your manners.', 130, STRIP.top + 44, 15, PALETTE.muted, 'left', FONT_UI);
    } else if (state.selected) {
      text(`${ITEMS[state.selected].name} in hand — click something to use it on.`, 130 + state.inventory.length * (STRIP.slot + STRIP.gap), STRIP.top + 44, 15, PALETTE.ochre, 'left', FONT_UI);
    }
    if (state.muted) text('Muted (M)', FIELD.width - 24, STRIP.top + 26, 13, PALETTE.muted, 'right', FONT_UI);
  }

  function drawDialogue(state) {
    const line = currentLine(state);
    if (!line) return;
    const box = DIALOGUE;
    context.fillStyle = 'rgba(16, 28, 46, 0.94)';
    context.beginPath();
    context.roundRect(box.left, box.top, box.right - box.left, box.bottom - box.top, 8);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(box.left, box.top, box.right - box.left, box.bottom - box.top, 8);
    context.stroke();
    const inner = box.left + 24;
    const width = box.right - box.left - 48;
    if (line.speaker !== '') {
      text(line.speaker, inner, box.top + 32, 20, PALETTE.ochre, 'left', FONT);
    }
    const shown = line.text.slice(0, Math.floor(state.dialogue.shown));
    const visible = wrap(shown, width, 22, FONT);
    const top = line.speaker !== '' ? box.top + 66 : box.top + 40;
    for (let i = 0; i < visible.length; i += 1) {
      text(visible[i], inner, top + i * 30, 22, PALETTE.text, 'left', FONT);
    }
    const done = state.dialogue.shown >= line.text.length;
    if (done) text('click to continue ▾', box.right - 24, box.bottom - 14, 14, PALETTE.muted, 'right', FONT_UI);
  }

  function drawTitle(state) {
    context.fillStyle = 'rgba(13, 27, 42, 0.62)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * 2);
    text(TITLE.game, FIELD.width / 2, 250, 64, PALETTE.ochre, 'center', FONT);
    text(TITLE.sub, FIELD.width / 2, 292, 24, PALETTE.text, 'center', FONT);
    context.strokeStyle = PALETTE.ochre;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(FIELD.width / 2 - 180, 318);
    context.lineTo(FIELD.width / 2 + 180, 318);
    context.stroke();
    for (let i = 0; i < TITLE.lines.length; i += 1) {
      text(TITLE.lines[i], FIELD.width / 2, 360 + i * 32, 22, PALETTE.text, 'center', FONT);
    }
    context.save();
    context.globalAlpha = pulse;
    text(TITLE.prompt, FIELD.width / 2, 480, 28, PALETTE.flame, 'center', FONT);
    context.restore();
    text(TITLE.hint, FIELD.width / 2, 640, 15, PALETTE.muted, 'center', FONT_UI);
  }

  function drawEnd(state) {
    context.fillStyle = 'rgba(13, 27, 42, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = 'rgba(16, 28, 46, 0.9)';
    context.beginPath();
    context.roundRect(240, 150, 800, 300, 10);
    context.fill();
    context.strokeStyle = PALETTE.ochre;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(240, 150, 800, 300, 10);
    context.stroke();
    text(ENDING.title, FIELD.width / 2, 240, 46, PALETTE.ochre, 'center', FONT);
    for (let i = 0; i < ENDING.lines.length; i += 1) {
      text(ENDING.lines[i], FIELD.width / 2, 300 + i * 32, 22, PALETTE.text, 'center', FONT);
    }
    const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * 2);
    context.save();
    context.globalAlpha = pulse;
    text(ENDING.prompt, FIELD.width / 2, 410, 24, PALETTE.flame, 'center', FONT);
    context.restore();
  }

  function drawCursor(state) {
    if (!state.cursor.inside) return;
    const { x, y } = state.cursor;
    const over = state.hovered !== null;
    context.strokeStyle = over ? PALETTE.ochre : PALETTE.text;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, over ? 12 : 8, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = over ? PALETTE.ochre : PALETTE.text;
    context.beginPath();
    context.arc(x, y, 2.5, 0, Math.PI * 2);
    context.fill();
    if (over) {
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        context.beginPath();
        context.moveTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15);
        context.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20);
        context.stroke();
      }
      const label = HOTSPOTS[state.hovered].label;
      context.font = font(16, FONT_UI);
      const width = context.measureText(label).width;
      context.fillStyle = 'rgba(13, 27, 42, 0.9)';
      context.beginPath();
      context.roundRect(x + 18, y - 30, width + 16, 24, 4);
      context.fill();
      text(label, x + 26, y - 13, 16, PALETTE.ochre, 'left', FONT_UI);
    }
  }

  // ---- the frame ---------------------------------------------------------

  /** Paint one frame: the room, the lamp's light, the UI, and the cursor. */
  function draw(state) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.shadow;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWall();
    drawWindow(state);
    drawDoor();
    drawToolbox(state);
    drawLogbook();
    drawLamp(state);
    if (state.flags.won) drawBeam(state);
    drawSilas(state);
    drawLever(state);
    drawMarkers(state);
    drawHotspotFrames(state);
    drawInventory(state);
    drawDialogue(state);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    else if (state.screen === SCREEN_END) drawEnd(state);
    drawCursor(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}

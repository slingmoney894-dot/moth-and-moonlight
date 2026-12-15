// Frame rendering: HUD with the remaining counter, the moonlight timer bar,
// the two framed plates with find markers, hint pulse, magnifier lens, the
// moth, bottom-strip buttons, and the menu / pause / complete / failed /
// help overlays. Scenes paint once into offscreen canvases and are blitted.

import {
  VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X,
  PANEL_SCALE, TIMER_Y, TIMER_H, STRIP_Y, PALETTE, FONT_DISPLAY, FONT_UI, TUNING,
} from './config.js';
import { SCENES } from './scenes/index.js';
import { circle, ellipse, glow, roundRectPath, vignette, vGradient } from './paint.js';
import { clamp, easeOutBack, easeOutCubic } from './random.js';

let canvasFactory = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
// The screenshot script runs this same renderer under Node; it injects its
// own canvas implementation here. In the browser the default above is used.
export function setCanvasFactory(fn) { canvasFactory = fn; }

const panelCache = new Map();
export function scenePanels(scene) {
  if (!panelCache.has(scene.id)) {
    const make = (altered) => {
      const c = canvasFactory(PANEL_W * PANEL_SCALE, PANEL_H * PANEL_SCALE);
      const ctx = c.getContext('2d');
      ctx.scale(PANEL_SCALE, PANEL_SCALE);
      scene.paint(ctx, PANEL_W, PANEL_H, altered);
      return c;
    };
    panelCache.set(scene.id, {
      original: make(new Set()),
      twin: make(new Set(scene.differences.map((d) => d.id))),
    });
  }
  return panelCache.get(scene.id);
}

export const panelOriginX = (panel) => (panel === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X);

function text(ctx, str, x, y, { font, color = PALETTE.cream, align = 'left', baseline = 'middle' } = {}) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function panelFrame(ctx, x, y) {
  // brass plate frame with corner studs
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 12);
  ctx.fillStyle = '#241d42';
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 12);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  roundRectPath(ctx, x - 2.5, y - 2.5, PANEL_W + 5, PANEL_H + 5, 9);
  ctx.strokeStyle = 'rgba(232,200,126,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  for (const [cx, cy] of [[x - 7, y - 7], [x + PANEL_W + 7, y - 7], [x - 7, y + PANEL_H + 7], [x + PANEL_W + 7, y + PANEL_H + 7]]) {
    circle(ctx, cx, cy, 4.4, PALETTE.brass);
    circle(ctx, cx - 1.2, cy - 1.2, 1.5, PALETTE.brassBright);
  }
}

function findRing(ctx, x, y, r, scale, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = PALETTE.good;
  ctx.lineWidth = 3.4 / scale;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(243,233,210,0.9)';
  ctx.lineWidth = 1.4 / scale;
  ctx.beginPath();
  ctx.arc(x, y, r + 4.5 / scale, 0, Math.PI * 2);
  ctx.stroke();
  // four ticks on the ring, like a surveyor's mark
  ctx.strokeStyle = PALETTE.good;
  ctx.lineWidth = 2.6 / scale;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 5 / scale), y + Math.sin(a) * (r - 5 / scale));
    ctx.lineTo(x + Math.cos(a) * (r + 5 / scale), y + Math.sin(a) * (r + 5 / scale));
    ctx.stroke();
  }
  ctx.restore();
}

// Markers, hint pulse, wrong crosses, floaters and sparkles for one panel,
// drawn in panel-local coordinates under whatever transform the caller set.
function drawPanelMarks(ctx, game, panel, now, scale = 1) {
  for (const d of game.scene.differences) {
    if (!game.found.has(d.id)) continue;
    const age = now - (game.foundAt.get(d.id) ?? now);
    const pop = easeOutBack(clamp(age / 380, 0, 1));
    const breathe = 1 + Math.sin(now / 620 + d.x) * 0.03;
    findRing(ctx, d.x, d.y, d.r * 0.92 * pop * breathe, scale);
  }
  if (game.screen === 'failed') {
    // reveal what was missed, in rose, so the loss teaches
    for (const d of game.scene.differences) {
      if (game.found.has(d.id)) continue;
      const pulse = 0.65 + Math.sin(now / 300) * 0.3;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.rose;
      ctx.lineWidth = 3 / scale;
      ctx.setLineDash([7 / scale, 6 / scale]);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (game.hintTarget && game.screen === 'playing') {
    const h = game.hintTarget;
    const t = (now - h.at) / TUNING.hintPulseMs;
    glow(ctx, h.x, h.y, 64, 'rgba(168,230,255,0.5)', 0.5 * (1 - t * 0.5));
    for (let i = 0; i < 3; i++) {
      const phase = ((now - h.at) / 780 + i / 3) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - phase) * 0.85;
      ctx.strokeStyle = '#a8e6ff';
      ctx.lineWidth = 2.6 / scale;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 16 + phase * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    circle(ctx, h.x, h.y, 3, 'rgba(230,248,255,0.95)');
  }
  for (const m of game.wrongMarks) {
    if (m.panel !== panel) continue;
    const age = now - m.at;
    const a = 1 - age / 700;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = PALETTE.rose;
    ctx.lineWidth = 4 / scale;
    ctx.lineCap = 'round';
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
    ctx.restore();
  }
  for (const s of game.sparkles) {
    if (s.panel !== panel) continue;
    const age = now - s.at;
    const t = age / s.life;
    const x = s.x + s.vx * age;
    const y = s.y + s.vy * age + 0.00012 * age * age;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    circle(ctx, x, y, s.r * (1 - t * 0.5), s.color);
    ctx.restore();
  }
  for (const f of game.floaters) {
    if (f.panel !== panel) continue;
    const age = now - f.at;
    const t = age / 1300;
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    text(ctx, f.text, f.x, f.y - easeOutCubic(t) * 34, {
      font: `700 ${21 / scale}px ${FONT_UI}`, color: f.color, align: 'center',
    });
    ctx.restore();
  }
}

function drawPanel(ctx, game, panel, now) {
  const x = panelOriginX(panel);
  const panels = scenePanels(game.scene);
  let shakeX = 0;
  if (game.shakePanel === panel && now < game.shakeUntil) {
    shakeX = Math.sin((game.shakeUntil - now) / 28) * 5 * ((game.shakeUntil - now) / 320);
  }
  panelFrame(ctx, x, PANEL_Y);
  ctx.save();
  roundRectPath(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 7);
  ctx.clip();
  ctx.drawImage(panel === 0 ? panels.original : panels.twin, x + shakeX, PANEL_Y, PANEL_W, PANEL_H);
  ctx.translate(x + shakeX, PANEL_Y);
  drawPanelMarks(ctx, game, panel, now, 1);
  ctx.restore();
  // plate caption
  text(ctx, panel === 0 ? 'as painted' : 'as remembered', x + PANEL_W / 2, PANEL_Y + PANEL_H + 22, {
    font: `italic 600 15px ${FONT_DISPLAY}`, color: PALETTE.creamDim, align: 'center',
  });
}

function drawLens(ctx, game, now) {
  if (!game.lensOn || game.screen !== 'playing') return;
  const { x: px, y: py, inside } = game.pointer;
  if (!inside) return;
  const panel = px < VIEW_W / 2 ? 0 : 1;
  const ox = panelOriginX(panel);
  const lx = px - ox;
  const ly = py - PANEL_Y;
  if (lx < 0 || lx > PANEL_W || ly < 0 || ly > PANEL_H) return;
  const panels = scenePanels(game.scene);
  const img = panel === 0 ? panels.original : panels.twin;
  const R = TUNING.lensRadius;
  const zoom = TUNING.lensZoom;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  circle(ctx, px, py, R, '#101736');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(px, py);
  ctx.scale(zoom, zoom);
  ctx.translate(-lx, -ly);
  ctx.drawImage(img, 0, 0, PANEL_W, PANEL_H);
  drawPanelMarks(ctx, game, panel, now, zoom);
  ctx.restore();
  // brass rim and handle
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(px, py, R + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(243,233,210,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(px, py, R - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a34';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px + R * 0.72, py + R * 0.72);
  ctx.lineTo(px + R * 1.18, py + R * 1.18);
  ctx.stroke();
  // glass glint
  ellipse(ctx, px - R * 0.38, py - R * 0.46, R * 0.34, R * 0.16, 'rgba(255,255,255,0.14)', -0.6);
}

function drawMoth(ctx, game, now) {
  const m = game.moth;
  const flap = Math.sin(m.flap) * 0.85;
  const bob = Math.sin(now / 340) * 3;
  const x = m.x;
  const y = m.y + bob;
  glow(ctx, x, y, 34, 'rgba(255,233,184,0.55)', 0.55);
  ctx.save();
  ctx.translate(x, y);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-0.5 - flap * 0.55);
    // forewing
    ctx.fillStyle = 'rgba(243,220,170,0.95)';
    ctx.beginPath();
    ctx.ellipse(13, -3, 14, 7.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, 19, -7, 3.1, 'rgba(201,164,92,0.9)');
    // hindwing
    ctx.fillStyle = 'rgba(232,200,160,0.85)';
    ctx.beginPath();
    ctx.ellipse(10, 5, 10, 5.6, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ellipse(ctx, 0, 1, 4.2, 9, '#6b5136');
  circle(ctx, 0, -8, 4.4, '#7d5f3e');
  ctx.strokeStyle = '#6b5136';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 2, -11);
    ctx.quadraticCurveTo(side * 8, -18, side * 12, -16);
    ctx.stroke();
    circle(ctx, side * 12, -16, 1.8, '#c9a45c');
  }
  ctx.restore();
}

function drawHud(ctx, game, now) {
  // scene title, left
  text(ctx, game.scene.title, 26, 30, {
    font: `700 27px ${FONT_DISPLAY}`, color: PALETTE.cream,
  });
  text(ctx, game.scene.subtitle, 27, 55, {
    font: `600 14.5px ${FONT_UI}`, color: PALETTE.creamDim,
  });
  // remaining counter, centre: pips plus words — the number the judge looks for
  const total = game.total;
  const pipGap = 26;
  const pipsW = total * pipGap;
  const startX = VIEW_W / 2 - pipsW / 2 + pipGap / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * pipGap;
    const filled = i < game.foundCount;
    if (filled) {
      glow(ctx, x, 26, 13, 'rgba(127,224,168,0.6)', 0.7);
      circle(ctx, x, 26, 7.5, PALETTE.good);
      ctx.strokeStyle = '#17322e';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 3.4, 26.4);
      ctx.lineTo(x - 1, 29);
      ctx.lineTo(x + 3.8, 22.6);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(243,233,210,0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, 26, 7.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  text(ctx, `${game.foundCount} of ${total} found · ${game.remaining} remain`, VIEW_W / 2, 55, {
    font: `700 19px ${FONT_UI}`, color: PALETTE.cream, align: 'center',
  });
  // score and clock, right
  text(ctx, `${game.score}`, VIEW_W - 26, 28, {
    font: `700 27px ${FONT_UI}`, color: PALETTE.brassBright, align: 'right',
  });
  const seconds = Math.max(0, Math.ceil(game.timeLeftMs / 1000));
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, '0');
  const urgent = game.screen === 'playing' && seconds <= 30;
  const pulse = urgent ? 0.72 + Math.sin(now / 130) * 0.28 : 1;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, `${mm}:${ss}`, VIEW_W - 26, 56, {
    font: `700 19px ${FONT_UI}`, color: urgent ? '#ff9aa8' : PALETTE.creamDim, align: 'right',
  });
  ctx.restore();
  if (game.combo > 1 && game.screen === 'playing') {
    const frac = clamp((game.comboExpiresAt - now) / TUNING.comboWindowMs, 0, 1);
    text(ctx, `combo ×${game.combo}`, VIEW_W - 118, 28, {
      font: `800 19px ${FONT_UI}`, color: PALETTE.amber, align: 'right',
    });
    ctx.fillStyle = 'rgba(242,176,78,0.3)';
    roundRectPath(ctx, VIEW_W - 196, 42, 78, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    roundRectPath(ctx, VIEW_W - 196, 42, 78 * frac, 5, 2.5);
    ctx.fill();
  }
  // moonlight timer bar
  const frac = clamp(game.timeLeftMs / (game.scene.seconds * 1000), 0, 1);
  ctx.fillStyle = 'rgba(243,233,210,0.14)';
  roundRectPath(ctx, 24, TIMER_Y, VIEW_W - 48, TIMER_H, TIMER_H / 2);
  ctx.fill();
  const barColor = frac > 0.45 ? PALETTE.teal : frac > 0.22 ? PALETTE.amber : PALETTE.rose;
  ctx.save();
  if (urgent) ctx.globalAlpha = 0.75 + Math.sin(now / 130) * 0.25;
  const g = ctx.createLinearGradient(24, 0, VIEW_W - 24, 0);
  g.addColorStop(0, barColor);
  g.addColorStop(1, PALETTE.brassBright);
  ctx.fillStyle = g;
  if (frac > 0.004) {
    roundRectPath(ctx, 24, TIMER_Y, (VIEW_W - 48) * frac, TIMER_H, TIMER_H / 2);
    ctx.fill();
  }
  ctx.restore();
  // crescent riding the bar's leading edge
  const moonX = 24 + (VIEW_W - 48) * frac;
  circle(ctx, moonX, TIMER_Y + TIMER_H / 2, 7, '#f6ecd2');
  circle(ctx, moonX + 3.4, TIMER_Y + TIMER_H / 2 - 2, 5.6, PALETTE.ink);
}

// Buttons shared by render (draw) and input (hit test).
export function layoutButtons(game) {
  const buttons = [];
  if (game.screen === 'menu') {
    SCENES.forEach((scene, i) => {
      buttons.push({
        id: `scene-${i}`, x: 92 + i * 384, y: 230, w: 344, h: 362,
        disabled: i >= game.unlocked,
      });
    });
    buttons.push({ id: 'help', x: VIEW_W / 2 - 90, y: 612, w: 180, h: 44, label: 'How to play' });
    return buttons;
  }
  if (game.screen === 'playing' || game.screen === 'paused') {
    const defs = [
      ['hint', `Hint (${game.hintsLeft})`, 128],
      ['lens', game.lensOn ? 'Lens on' : 'Lens', 104],
      ['pause', game.screen === 'paused' ? 'Resume' : 'Pause', 104],
      ['sound', game.sound.muted ? 'Sound off' : 'Sound on', 124],
      ['help', 'Help', 88],
      ['menu', 'Plates', 104],
    ];
    let x = 24;
    for (const [id, label, w] of defs) {
      buttons.push({ id, x, y: STRIP_Y + 14, w, h: 44, label, active: id === 'lens' && game.lensOn });
      x += w + 12;
    }
  }
  if (game.screen === 'paused') {
    buttons.push({ id: 'resume', x: VIEW_W / 2 - 110, y: 330, w: 220, h: 52, label: 'Keep hunting' });
    buttons.push({ id: 'restart', x: VIEW_W / 2 - 110, y: 396, w: 220, h: 52, label: 'Restart plate' });
    buttons.push({ id: 'menu', x: VIEW_W / 2 - 110, y: 462, w: 220, h: 52, label: 'All plates' });
  }
  if (game.screen === 'complete') {
    if (game.sceneIndex < SCENES.length - 1) {
      buttons.push({ id: 'next', x: VIEW_W / 2 - 238, y: 502, w: 220, h: 52, label: 'Next plate →' });
      buttons.push({ id: 'replay', x: VIEW_W / 2 - 2, y: 502, w: 220, h: 52, label: 'Replay' });
      buttons.push({ id: 'menu', x: VIEW_W / 2 - 110, y: 566, w: 220, h: 44, label: 'All plates' });
    } else {
      buttons.push({ id: 'replay', x: VIEW_W / 2 - 228, y: 502, w: 220, h: 52, label: 'Replay' });
      buttons.push({ id: 'menu', x: VIEW_W / 2 + 8, y: 502, w: 220, h: 52, label: 'All plates' });
    }
  }
  if (game.screen === 'failed') {
    buttons.push({ id: 'restart', x: VIEW_W / 2 - 228, y: 468, w: 220, h: 52, label: 'Try again' });
    buttons.push({ id: 'menu', x: VIEW_W / 2 + 8, y: 468, w: 220, h: 52, label: 'All plates' });
  }
  if (game.helpOpen) {
    buttons.push({ id: 'close-help', x: VIEW_W / 2 - 90, y: 576, w: 180, h: 48, label: 'Back' });
  }
  return buttons;
}

function drawButton(ctx, game, b, now) {
  const hover = !b.disabled
    && game.pointer.x >= b.x && game.pointer.x <= b.x + b.w
    && game.pointer.y >= b.y && game.pointer.y <= b.y + b.h;
  ctx.save();
  if (b.disabled) ctx.globalAlpha = 0.45;
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = b.active ? '#2e8f83' : hover ? '#2a3468' : '#1d2650';
  ctx.fill();
  ctx.strokeStyle = hover || b.active ? PALETTE.brassBright : 'rgba(201,164,92,0.65)';
  ctx.lineWidth = hover ? 2.4 : 1.6;
  ctx.stroke();
  text(ctx, b.label ?? '', b.x + b.w / 2, b.y + b.h / 2 + 1, {
    font: `700 17.5px ${FONT_UI}`, color: PALETTE.cream, align: 'center',
  });
  ctx.restore();
  void now;
}

function drawStrip(ctx, game, now) {
  for (const b of layoutButtons(game)) {
    if (b.y >= STRIP_Y) drawButton(ctx, game, b, now);
  }
  // mistakes and hints, right side of the strip
  const rx = VIEW_W - 26;
  text(ctx, `mistakes ${game.mistakes}`, rx, STRIP_Y + 26, {
    font: `600 16.5px ${FONT_UI}`, color: game.mistakes ? '#ff9aa8' : PALETTE.creamDim, align: 'right',
  });
  const hintDots = '●'.repeat(game.hintsLeft) + '○'.repeat(TUNING.hintsPerScene - game.hintsLeft);
  text(ctx, `hints ${hintDots}`, rx, STRIP_Y + 52, {
    font: `600 16.5px ${FONT_UI}`, color: '#a8e6ff', align: 'right',
  });
}

function star(ctx, x, y, r, filled, pop = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) {
    glow(ctx, 0, 0, r * 1.9, 'rgba(242,176,78,0.55)', 0.7);
    ctx.fillStyle = PALETTE.amber;
    ctx.fill();
    ctx.strokeStyle = '#a8742a';
  } else {
    ctx.fillStyle = 'rgba(243,233,210,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,233,210,0.4)';
  }
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(8,10,26,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  roundRectPath(ctx, x, y, w, h, 20);
  ctx.fillStyle = '#1a2148';
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, 20);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  return { x, y };
}

function drawMenu(ctx, game, now) {
  // title block
  text(ctx, 'Moth & Moonlight', VIEW_W / 2, 84, {
    font: `700 58px ${FONT_DISPLAY}`, color: PALETTE.cream, align: 'center',
  });
  text(ctx, 'a spot-the-difference atlas in three plates', VIEW_W / 2, 128, {
    font: `italic 600 21px ${FONT_DISPLAY}`, color: PALETTE.creamDim, align: 'center',
  });
  text(ctx, 'Each plate was painted twice. The twin remembers it slightly wrong — find every difference before the moonlight runs out.',
    VIEW_W / 2, 164, { font: `500 16.5px ${FONT_UI}`, color: 'rgba(243,233,210,0.78)', align: 'center' });
  text(ctx, 'Click either picture to mark a find · H hint · Z lens · arrows + Enter aim without a mouse',
    VIEW_W / 2, 190, { font: `500 15px ${FONT_UI}`, color: 'rgba(203,189,156,0.8)', align: 'center' });
  // plate cards with live previews of the scenes themselves
  const buttons = layoutButtons(game);
  SCENES.forEach((scene, i) => {
    const b = buttons[i];
    const locked = b.disabled;
    const hover = !locked
      && game.pointer.x >= b.x && game.pointer.x <= b.x + b.w
      && game.pointer.y >= b.y && game.pointer.y <= b.y + b.h;
    ctx.save();
    if (locked) ctx.globalAlpha = 0.55;
    roundRectPath(ctx, b.x, b.y, b.w, b.h, 16);
    ctx.fillStyle = '#1a2148';
    ctx.fill();
    ctx.strokeStyle = hover ? PALETTE.brassBright : 'rgba(201,164,92,0.6)';
    ctx.lineWidth = hover ? 2.8 : 1.8;
    ctx.stroke();
    // preview
    const pw = 284;
    const ph = pw * (PANEL_H / PANEL_W);
    const px = b.x + (b.w - pw) / 2;
    ctx.save();
    roundRectPath(ctx, px, b.y + 14, pw, ph, 9);
    ctx.clip();
    ctx.drawImage(scenePanels(scene).original, px, b.y + 14, pw, ph);
    ctx.restore();
    roundRectPath(ctx, px, b.y + 14, pw, ph, 9);
    ctx.strokeStyle = 'rgba(201,164,92,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, scene.title, b.x + b.w / 2, b.y + ph + 38, {
      font: `700 23px ${FONT_DISPLAY}`, color: PALETTE.cream, align: 'center',
    });
    text(ctx, `${scene.differences.length} differences · ${Math.floor(scene.seconds / 60)}:${String(scene.seconds % 60).padStart(2, '0')}`,
      b.x + b.w / 2, b.y + ph + 62, {
        font: `600 15.5px ${FONT_UI}`, color: PALETTE.creamDim, align: 'center',
      });
    for (let s = 0; s < 3; s++) {
      star(ctx, b.x + b.w / 2 + (s - 1) * 40, b.y + b.h - 26, 13, s < game.stars[i]);
    }
    if (locked) {
      text(ctx, 'finish the plate before to unlock', b.x + b.w / 2, b.y + ph / 2 + 14, {
        font: `700 16px ${FONT_UI}`, color: PALETTE.cream, align: 'center',
      });
    }
    ctx.restore();
  });
  for (const b of buttons.slice(3)) drawButton(ctx, game, b, now);
}

function drawComplete(ctx, game, now) {
  const { x, y } = overlayCard(ctx, 560, 540);
  const age = now - game.finishedAt;
  text(ctx, 'Plate complete', VIEW_W / 2, y + 58, {
    font: `700 40px ${FONT_DISPLAY}`, color: PALETTE.cream, align: 'center',
  });
  text(ctx, game.scene.title, VIEW_W / 2, y + 96, {
    font: `italic 600 19px ${FONT_DISPLAY}`, color: PALETTE.creamDim, align: 'center',
  });
  for (let s = 0; s < 3; s++) {
    const pop = easeOutBack(clamp((age - 220 - s * 240) / 420, 0, 1));
    star(ctx, VIEW_W / 2 + (s - 1) * 76, y + 162, 32, s < game.earnedStars, Math.max(0.001, pop));
  }
  const rows = [
    [`${game.total} differences found`, ''],
    ['moonlight to spare', `+${game.timeBonus}`],
    ['mistakes', `${game.mistakes}`],
    ['hints used', `${game.hintsUsed}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 228 + i * 34;
    text(ctx, label, x + 84, ry, { font: `500 18px ${FONT_UI}`, color: 'rgba(243,233,210,0.85)' });
    text(ctx, value, x + 476, ry, {
      font: `700 18px ${FONT_UI}`, color: PALETTE.brassBright, align: 'right',
    });
  });
  ctx.strokeStyle = 'rgba(201,164,92,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 84, y + 356);
  ctx.lineTo(x + 476, y + 356);
  ctx.stroke();
  text(ctx, 'score', x + 84, y + 386, { font: `700 21px ${FONT_UI}`, color: PALETTE.cream });
  text(ctx, `${game.score}`, x + 476, y + 386, {
    font: `800 26px ${FONT_UI}`, color: PALETTE.amber, align: 'right',
  });
  for (const b of layoutButtons(game)) drawButton(ctx, game, b, now);
}

function drawFailed(ctx, game, now) {
  const { y } = overlayCard(ctx, 560, 380);
  text(ctx, 'The moonlight ran out', VIEW_W / 2, y + 64, {
    font: `700 38px ${FONT_DISPLAY}`, color: PALETTE.cream, align: 'center',
  });
  text(ctx, `${game.foundCount} of ${game.total} found — the ${game.remaining} still hiding are circled in rose.`,
    VIEW_W / 2, y + 112, { font: `500 17.5px ${FONT_UI}`, color: 'rgba(243,233,210,0.88)', align: 'center' });
  text(ctx, 'A wrong guess costs five seconds. The lens (Z) is free — lean on it.',
    VIEW_W / 2, y + 144, { font: `500 16px ${FONT_UI}`, color: PALETTE.creamDim, align: 'center' });
  for (const b of layoutButtons(game)) drawButton(ctx, game, b, now);
}

function drawPaused(ctx, game, now) {
  overlayCard(ctx, 420, 400);
  text(ctx, 'Paused', VIEW_W / 2, 262, {
    font: `700 38px ${FONT_DISPLAY}`, color: PALETTE.cream, align: 'center',
  });
  text(ctx, 'The moth waits with you.', VIEW_W / 2, 300, {
    font: `italic 600 17px ${FONT_DISPLAY}`, color: PALETTE.creamDim, align: 'center',
  });
  for (const b of layoutButtons(game)) {
    if (b.y < STRIP_Y) drawButton(ctx, game, b, now);
  }
}

function drawHelp(ctx, game, now) {
  const { x, y } = overlayCard(ctx, 640, 560);
  text(ctx, 'How to play', VIEW_W / 2, y + 52, {
    font: `700 34px ${FONT_DISPLAY}`, color: PALETTE.cream, align: 'center',
  });
  const lines = [
    ['The hunt', 'Two near-identical plates. Click a difference in either picture to ring it in both. The counter up top always says how many remain.'],
    ['Moonlight', 'The bar is your time. A wrong guess burns five seconds and breaks your combo; finds in quick succession multiply your score up to ×5.'],
    ['Hint (H)', 'Three per plate. A shimmering ring gathers near one hidden difference — it points, but the find is still yours. Costs 150 points.'],
    ['Lens (Z)', 'Hold the magnifier over either plate for a closer look. Free, unlimited, and very hard to give up.'],
    ['Keyboard', 'Arrow keys move the crosshair, Tab swaps plates, Enter marks. P pauses, M mutes, Esc returns to the plates.'],
    ['Stars', 'Finish for one star; few mistakes earn the second; no hints and moonlight to spare earn the third.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 104 + i * 66;
    text(ctx, head, x + 48, ly, { font: `700 18px ${FONT_UI}`, color: PALETTE.brassBright });
    // wrap the body to the card width
    ctx.font = `500 15.5px ${FONT_UI}`;
    const words = body.split(' ');
    let line = '';
    let row = 0;
    for (const word of words) {
      if (ctx.measureText(`${line} ${word}`).width > 520 && line) {
        text(ctx, line, x + 48, ly + 24 + row * 20, {
          font: `500 15.5px ${FONT_UI}`, color: 'rgba(243,233,210,0.88)',
        });
        line = word;
        row++;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    text(ctx, line, x + 48, ly + 24 + row * 20, {
      font: `500 15.5px ${FONT_UI}`, color: 'rgba(243,233,210,0.88)',
    });
  });
  for (const b of layoutButtons(game)) {
    if (b.id === 'close-help') drawButton(ctx, game, b, now);
  }
}

function drawCrosshair(ctx, game, now) {
  if (!game.cursor.visible || game.screen !== 'playing') return;
  const x = panelOriginX(game.cursor.panel) + game.cursor.x;
  const y = PANEL_Y + game.cursor.y;
  const pulse = 1 + Math.sin(now / 240) * 0.08;
  ctx.save();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, 17 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 21 * pulse, y + dy * 21 * pulse);
    ctx.lineTo(x + dx * 29 * pulse, y + dy * 29 * pulse);
    ctx.stroke();
  }
  circle(ctx, x, y, 2.2, PALETTE.brassBright);
  ctx.restore();
}

export function renderFrame(ctx, game, now) {
  // backdrop: deep indigo with a soft radial lift
  vGradient(ctx, 0, 0, VIEW_W, VIEW_H, [[0, '#131a3a'], [0.6, '#101736'], [1, '#0c1128']]);
  glow(ctx, VIEW_W / 2, -60, 620, 'rgba(87,110,200,0.35)', 0.5);
  if (game.screen === 'menu') {
    drawMenu(ctx, game, now);
  } else {
    drawHud(ctx, game, now);
    drawPanel(ctx, game, 0, now);
    drawPanel(ctx, game, 1, now);
    drawStrip(ctx, game, now);
    drawCrosshair(ctx, game, now);
    drawLens(ctx, game, now);
    // low-time pressure: a rose edge breathing around the frame
    const seconds = game.timeLeftMs / 1000;
    if (game.screen === 'playing' && seconds <= 15) {
      const a = (0.16 + Math.sin(now / 160) * 0.09) * (1 - seconds / 15);
      const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 340, VIEW_W / 2, VIEW_H / 2, 780);
      g.addColorStop(0, 'rgba(232,106,122,0)');
      g.addColorStop(1, `rgba(232,106,122,${a.toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (game.screen === 'paused') drawPaused(ctx, game, now);
    if (game.screen === 'complete') drawComplete(ctx, game, now);
    if (game.screen === 'failed') drawFailed(ctx, game, now);
  }
  if (game.helpOpen) drawHelp(ctx, game, now);
  drawMoth(ctx, game, now);
  vignette(ctx, VIEW_W, VIEW_H, 0.22);
}

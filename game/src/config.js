// Shared layout, palette and tuning for Moth & Moonlight.
// Everything is drawn on one 1280x720 logical canvas; the two scene panels
// share one coordinate space so a difference sits at the same point in both.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PANEL_W = 604;
export const PANEL_H = 524;
export const PANEL_Y = 94;
export const PANEL_LEFT_X = 24;
export const PANEL_RIGHT_X = 652;
export const PANEL_SCALE = 2; // offscreen scene render scale, for crisp lines

export const HUD_H = 72;
export const TIMER_Y = 76;
export const TIMER_H = 8;
export const STRIP_Y = 634;

export const PALETTE = {
  ink: '#0d1226',
  inkSoft: '#161e3d',
  inkPanel: '#1b2450',
  brass: '#c9a45c',
  brassBright: '#e8c87e',
  cream: '#f3e9d2',
  creamDim: '#cbbd9c',
  teal: '#57c7b8',
  tealDeep: '#2e8f83',
  rose: '#e86a7a',
  amber: '#f2b04e',
  good: '#7fe0a8',
};

export const FONT_DISPLAY = 'Georgia, "DejaVu Serif", "Times New Roman", serif';
export const FONT_UI = '"Segoe UI", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';

export const TUNING = {
  pointsPerFind: 100,
  comboWindowMs: 9000,     // a find inside this window raises the multiplier
  comboMax: 5,
  wrongPenaltySeconds: 5,
  hintCost: 150,
  hintsPerScene: 3,
  hintPulseMs: 2600,
  minHitRadius: 30,        // panel pixels; generous so a fair click always counts
  lensZoom: 2.1,
  lensRadius: 92,
};

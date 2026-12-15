// Boot and main loop: fit the 1280x720 frame to the window at device pixel
// ratio, advance the game clock, render. With ?shot=1..4 the game freezes in
// a staged moment instead, for screenshots.

import { VIEW_W, VIEW_H } from './config.js';
import { Game } from './state.js';
import { SoundBoard } from './audio.js';
import { renderFrame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = new Game(new SoundBoard());

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozenNow = 100000;
if (shot) stageShot(game, shot, frozenNow);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(50, nowMs - last);
  last = nowMs;
  const now = shot ? frozenNow : nowMs;
  if (!shot) game.update(now, dt);
  const sx = canvas.width / VIEW_W;
  const sy = canvas.height / VIEW_H;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  renderFrame(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

attachInput(canvas, game, () => (shot ? frozenNow : performance.now()));

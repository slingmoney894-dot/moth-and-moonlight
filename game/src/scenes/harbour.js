// Plate I — "Harbour of Small Hours". A dusk harbour: lighthouse beam, village
// windows, three boats, a pier with a cat. Seven differences hide in the twin:
// a lighthouse stripe, a missing gull, a darkened window, a sail emblem, the
// cat's scarf, one bunting flag, and a missing pier lantern.

import { makeRandom } from '../random.js';
import {
  vGradient, circle, ellipse, glow, starField, moon, paperLantern,
  windowPane, bunting, reflectionStreaks, vignette, speckle, roundRectPath,
} from '../paint.js';

const GULLS = [
  { x: 214, y: 104, s: 1.0 }, { x: 252, y: 88, s: 0.85 }, { x: 292, y: 106, s: 1.1 },
  { x: 330, y: 86, s: 0.8 }, { x: 364, y: 112, s: 0.95 },
];
const FLAG_COLORS = ['#e86a7a', '#f2b04e', '#57c7b8', '#f3e9d2', '#e86a7a', '#57c7b8', '#f2b04e', '#f3e9d2', '#e86a7a'];

function gull(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(243,233,210,0.92)';
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y + 2 * s);
  ctx.quadraticCurveTo(x - 5 * s, y - 5 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 5 * s, x + 11 * s, y + 2 * s);
  ctx.stroke();
}

function house(ctx, x, baseY, w, h, wall, roof, litWindows, darkOne) {
  // walls
  ctx.fillStyle = wall;
  ctx.fillRect(x, baseY - h, w, h);
  // roof with a slight overhang
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 6, baseY - h);
  ctx.lineTo(x + w / 2, baseY - h - w * 0.42);
  ctx.lineTo(x + w + 6, baseY - h);
  ctx.closePath();
  ctx.fill();
  // chimney
  ctx.fillStyle = '#3a2f4a';
  ctx.fillRect(x + w * 0.68, baseY - h - w * 0.34, 9, 20);
  // windows, two columns
  const cols = 2;
  const rows = Math.max(1, Math.floor(h / 34));
  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 10 + c * (w - 34);
      const wy = baseY - h + 14 + r * 32;
      const lit = litWindows.includes(index) && index !== darkOne;
      windowPane(ctx, wx, wy, 13, 17, lit);
      index++;
    }
  }
  // door
  ctx.fillStyle = '#241c38';
  roundRectPath(ctx, x + w / 2 - 7, baseY - 26, 14, 26, 6);
  ctx.fill();
  circle(ctx, x + w / 2 + 3.5, baseY - 13, 1.6, '#e8c87e');
}

function boat(ctx, x, waterY, s, sailColor, stripeColor, emblem) {
  // hull reflection first, under the boat
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#0e1836';
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, waterY + 4);
  ctx.lineTo(x + 34 * s, waterY + 4);
  ctx.lineTo(x + 22 * s, waterY + 20 * s);
  ctx.lineTo(x - 22 * s, waterY + 20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // mast and rigging
  ctx.strokeStyle = 'rgba(24,20,36,0.9)';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(x, waterY - 4);
  ctx.lineTo(x, waterY - 92 * s);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(243,233,210,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, waterY - 90 * s); ctx.lineTo(x - 36 * s, waterY - 6);
  ctx.moveTo(x, waterY - 90 * s); ctx.lineTo(x + 38 * s, waterY - 6);
  ctx.stroke();
  // main sail (right of mast) with a coloured foot stripe
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(x + 3 * s, waterY - 88 * s);
  ctx.quadraticCurveTo(x + 34 * s, waterY - 46 * s, x + 30 * s, waterY - 12 * s);
  ctx.lineTo(x + 3 * s, waterY - 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = stripeColor;
  ctx.fillRect(x, waterY - 24 * s, 38 * s, 7 * s);
  ctx.restore();
  if (emblem) {
    // a small crescent sewn on the sail
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 15 * s, waterY - 52 * s, 7.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a45c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 18.5 * s, waterY - 54 * s, 6.4 * s, 0, Math.PI * 2);
    ctx.fillStyle = sailColor;
    ctx.fill();
    ctx.restore();
  }
  // jib (left of mast)
  ctx.fillStyle = 'rgba(243,233,210,0.88)';
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, waterY - 84 * s);
  ctx.quadraticCurveTo(x - 26 * s, waterY - 44 * s, x - 28 * s, waterY - 12 * s);
  ctx.lineTo(x - 3 * s, waterY - 12 * s);
  ctx.closePath();
  ctx.fill();
  // pennant
  ctx.fillStyle = '#e86a7a';
  ctx.beginPath();
  ctx.moveTo(x, waterY - 92 * s);
  ctx.lineTo(x + 15 * s, waterY - 88 * s);
  ctx.lineTo(x, waterY - 84 * s);
  ctx.closePath();
  ctx.fill();
  // hull
  ctx.fillStyle = '#4a2f3a';
  ctx.beginPath();
  ctx.moveTo(x - 38 * s, waterY - 10 * s);
  ctx.lineTo(x + 38 * s, waterY - 10 * s);
  ctx.lineTo(x + 26 * s, waterY + 6 * s);
  ctx.lineTo(x - 26 * s, waterY + 6 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(x - 38 * s, waterY - 13 * s, 76 * s, 3.4 * s);
  // lantern at the stern
  paperLantern(ctx, x - 30 * s, waterY - 24 * s, 6.5 * s, '#e86a7a');
}

function lighthouse(ctx, altered) {
  const x = 92;
  const baseY = 312;
  // rocks
  ctx.fillStyle = '#1a2142';
  ctx.beginPath();
  ctx.moveTo(18, 360);
  ctx.quadraticCurveTo(52, 306, 92, 304);
  ctx.quadraticCurveTo(138, 306, 168, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(243,233,210,0.10)';
  ctx.beginPath();
  ctx.moveTo(40, 344);
  ctx.quadraticCurveTo(70, 316, 104, 314);
  ctx.quadraticCurveTo(84, 330, 62, 348);
  ctx.closePath();
  ctx.fill();
  // beam, sweeping right across the water (drawn before the tower cap)
  const lampX = x;
  const lampY = 158;
  const beam = ctx.createLinearGradient(lampX, lampY, 540, 330);
  beam.addColorStop(0, 'rgba(255,233,184,0.34)');
  beam.addColorStop(1, 'rgba(255,233,184,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lampX, lampY - 6);
  ctx.lineTo(545, 292);
  ctx.lineTo(545, 372);
  ctx.lineTo(lampX, lampY + 8);
  ctx.closePath();
  ctx.fill();
  // tapered tower with stripes; the middle stripe is a difference
  const topW = 30;
  const botW = 46;
  const topY = 176;
  const stripes = 5;
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const y0 = topY + (baseY - topY) * t0;
    const y1 = topY + (baseY - topY) * t1;
    const w0 = topW + (botW - topW) * t0;
    const w1 = topW + (botW - topW) * t1;
    let color = i % 2 === 0 ? '#f3e9d2' : '#c75b4a';
    if (altered.has('stripe') && i === 2) color = '#2e8f83';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, y0);
    ctx.lineTo(x + w0 / 2, y0);
    ctx.lineTo(x + w1 / 2, y1);
    ctx.lineTo(x - w1 / 2, y1);
    ctx.closePath();
    ctx.fill();
  }
  // shading down the right side
  ctx.fillStyle = 'rgba(20,16,40,0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 4, topY);
  ctx.lineTo(x + topW / 2, topY);
  ctx.lineTo(x + botW / 2, baseY);
  ctx.lineTo(x + 6, baseY);
  ctx.closePath();
  ctx.fill();
  // two small windows up the tower
  windowPane(ctx, x - 5, 216, 10, 13, true);
  windowPane(ctx, x - 5, 262, 10, 13, false);
  // gallery and lamp room
  ctx.fillStyle = '#2a2140';
  ctx.fillRect(x - 24, 168, 48, 8);
  for (let i = 0; i < 7; i++) ctx.fillRect(x - 22 + i * 7.4, 158, 2, 10);
  glow(ctx, lampX, lampY - 2, 52, 'rgba(255,220,150,0.75)', 0.8);
  ctx.fillStyle = '#ffe9b8';
  ctx.fillRect(x - 11, 146, 22, 22);
  ctx.strokeStyle = '#2a2140';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 11, 146, 22, 22);
  ctx.beginPath();
  ctx.moveTo(x, 146); ctx.lineTo(x, 168);
  ctx.stroke();
  // cap
  ctx.fillStyle = '#7a3f3a';
  ctx.beginPath();
  ctx.moveTo(x - 16, 146);
  ctx.lineTo(x, 126);
  ctx.lineTo(x + 16, 146);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, 124, 3, '#c9a45c');
  // keeper's cottage at the foot
  house(ctx, 128, 352, 54, 44, '#5d4763', '#2a2140', [0, 2], -1);
}

function cat(ctx, x, y, scarf) {
  // sitting cat silhouette, tail curled round, wearing a scarf
  ctx.fillStyle = '#141b33';
  ellipse(ctx, x, y - 13, 15, 17, '#141b33');           // body
  circle(ctx, x + 3, y - 36, 10.5, '#141b33');          // head
  ctx.beginPath();                                       // ears
  ctx.moveTo(x - 5, y - 43); ctx.lineTo(x - 3, y - 53); ctx.lineTo(x + 2, y - 45);
  ctx.moveTo(x + 6, y - 45); ctx.lineTo(x + 11, y - 53); ctx.lineTo(x + 13, y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#141b33';                           // tail wrapping the paws
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 4);
  ctx.quadraticCurveTo(x - 24, y + 2, x - 6, y + 3);
  ctx.quadraticCurveTo(x + 10, y + 4, x + 17, y - 2);
  ctx.stroke();
  ellipse(ctx, x + 8, y + 1, 9, 3.4, '#141b33');        // front paws
  // scarf: band + hanging end
  ctx.fillStyle = scarf;
  roundRectPath(ctx, x - 6, y - 30, 19, 6.5, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 9, y - 25);
  ctx.lineTo(x + 15, y - 25);
  ctx.lineTo(x + 13, y - 10);
  ctx.lineTo(x + 8, y - 12);
  ctx.closePath();
  ctx.fill();
  // one amber eye catching the light
  circle(ctx, x + 8.5, y - 37, 1.7, '#f2b04e');
}

function pier(ctx, altered) {
  // deck in shallow perspective, bottom-left
  const deck = ctx.createLinearGradient(0, 430, 0, 524);
  deck.addColorStop(0, '#5a4238');
  deck.addColorStop(1, '#3c2b30');
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(0, 468);
  ctx.lineTo(338, 436);
  ctx.lineTo(338, 524);
  ctx.lineTo(0, 524);
  ctx.closePath();
  ctx.fill();
  // plank seams running to the vanishing point
  ctx.strokeStyle = 'rgba(20,14,20,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 7; i++) {
    const y = 468 + i * 9;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(338, 436 + i * 13.5);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = 34 + i * 58;
    ctx.beginPath();
    ctx.moveTo(x, 468 - (x / 338) * 32);
    ctx.lineTo(x - 14, 524);
    ctx.stroke();
  }
  // edge beam catching lantern light
  ctx.strokeStyle = 'rgba(232,200,126,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 468);
  ctx.lineTo(338, 436);
  ctx.stroke();
  // posts down into the water
  ctx.fillStyle = '#2e2230';
  for (const px of [26, 140, 252, 330]) {
    const topY = 468 - (px / 338) * 32;
    ctx.fillRect(px - 5, topY - 4, 10, 524 - topY + 4);
  }
  // lantern posts: the tall one carries two lanterns (one is a difference)
  const post = (x, topY) => {
    ctx.fillStyle = '#241c38';
    ctx.fillRect(x - 3.4, topY, 6.8, 470 - topY);
    circle(ctx, x, topY - 2, 4, '#c9a45c');
  };
  post(56, 336);
  post(306, 356);
  ctx.strokeStyle = '#241c38';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(56, 344); ctx.lineTo(84, 344);
  ctx.moveTo(306, 364); ctx.lineTo(282, 364);
  ctx.stroke();
  paperLantern(ctx, 84, 362, 13, '#f2b04e');
  if (!altered.has('lantern')) paperLantern(ctx, 56, 392, 11, '#e86a7a');
  paperLantern(ctx, 282, 380, 12, '#57c7b8');
  // bunting between the posts; one flag changes colour in the twin
  const colors = FLAG_COLORS.map((c, i) => (altered.has('flag') && i === 4 ? '#57c7b8' : c));
  bunting(ctx, 56, 340, 306, 360, 30, 9, colors);
  // crates, barrel and a coil of rope at the pier end
  const crate = (x, y, s) => {
    ctx.fillStyle = '#7a5a40';
    ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = 'rgba(40,26,20,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + s - 2, y + s - 2);
    ctx.moveTo(x + s - 2, y + 2); ctx.lineTo(x + 2, y + s - 2);
    ctx.stroke();
  };
  crate(262, 452, 40);
  crate(272, 418, 34);
  ctx.fillStyle = '#5d4763';
  roundRectPath(ctx, 222, 446, 30, 42, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,30,0.6)';
  ctx.lineWidth = 2.4;
  for (const yy of [456, 468, 480]) {
    ctx.beginPath();
    ctx.moveTo(222, yy); ctx.lineTo(252, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(150, 492 - i * 4, 22 - i * 4, 7 - i, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  cat(ctx, 196, 478, altered.has('scarf') ? '#57c7b8' : '#f2b04e');
}

export const harbour = {
  id: 'harbour',
  title: 'Harbour of Small Hours',
  subtitle: 'Plate I · seven differences',
  seconds: 150,
  seed: 1201,
  differences: [
    { id: 'stripe', x: 92, y: 244, r: 36, label: 'the lighthouse stripe' },
    { id: 'gull', x: 292, y: 106, r: 34, label: 'a gull in the flock' },
    { id: 'window', x: 398, y: 332, r: 32, label: 'a cottage window' },
    { id: 'emblem', x: 443, y: 360, r: 36, label: 'the crescent on the sail' },
    { id: 'scarf', x: 199, y: 448, r: 34, label: "the cat's scarf" },
    { id: 'flag', x: 181, y: 372, r: 34, label: 'one bunting flag' },
    { id: 'lantern', x: 56, y: 392, r: 34, label: 'the lower pier lantern' },
  ],
  paint(ctx, W, H, altered) {
    const sky = makeRandom(this.seed);
    const water = makeRandom(this.seed + 7);
    vGradient(ctx, 0, 0, W, 360, [
      [0, '#1b2450'], [0.45, '#3a3468'], [0.78, '#7a5570'], [1, '#d98a5f'],
    ]);
    starField(ctx, sky, W, 290, 130, 0.9);
    moon(ctx, 496, 76, 29);
    // thin dusk clouds
    ctx.fillStyle = 'rgba(58,52,104,0.55)';
    for (const [cx, cy, cw] of [[150, 70, 150], [380, 128, 190], [90, 168, 120], [520, 180, 130]]) {
      ellipse(ctx, cx, cy, cw / 2, 11, 'rgba(58,52,104,0.5)');
      ellipse(ctx, cx + 26, cy - 8, cw / 3, 9, 'rgba(74,64,118,0.45)');
    }
    // gulls (one is a difference)
    GULLS.forEach((g, i) => {
      if (altered.has('gull') && i === 2) return;
      gull(ctx, g.x, g.y, g.s);
    });
    // distant headland behind the village
    ctx.fillStyle = '#232a52';
    ctx.beginPath();
    ctx.moveTo(180, 360);
    ctx.quadraticCurveTo(360, 268, 604, 322);
    ctx.lineTo(604, 360);
    ctx.closePath();
    ctx.fill();
    // village row; the middle house loses a lit window in the twin
    house(ctx, 238, 358, 62, 72, '#4a3f63', '#2a2140', [0, 1, 3], -1);
    house(ctx, 306, 358, 70, 92, '#5d4763', '#7a3f3a', [0, 2, 3, 5], -1);
    house(ctx, 382, 358, 66, 80, '#3f4a6b', '#2a2140', [0, 1, 2, 3], altered.has('window') ? 2 : -1);
    house(ctx, 454, 358, 60, 66, '#6b4a52', '#3a2f4a', [1, 2], -1);
    house(ctx, 520, 358, 68, 86, '#4a3f63', '#7a3f3a', [0, 3, 4], -1);
    // chimney smoke curls
    ctx.strokeStyle = 'rgba(243,233,210,0.4)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [sx, sy] of [[356, 240], [566, 246]]) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(sx - 8, sy - 16, sx + 10, sy - 26, sx + 2, sy - 42);
      ctx.bezierCurveTo(sx - 4, sy - 54, sx + 12, sy - 60, sx + 18, sy - 72);
      ctx.stroke();
    }
    lighthouse(ctx, altered);
    // water
    vGradient(ctx, 0, 356, W, H - 356, [
      [0, '#3d4a7d'], [0.25, '#27406b'], [1, '#16264a'],
    ]);
    ctx.fillStyle = 'rgba(217,138,95,0.35)';
    ctx.fillRect(0, 356, W, 3);
    reflectionStreaks(ctx, water, 496, 364, 500, 44, '#f6ecd2', 26);
    reflectionStreaks(ctx, water, 92, 364, 470, 30, '#ffd98a', 20);
    reflectionStreaks(ctx, water, 415, 362, 430, 90, '#ffd98a', 14);
    // wave flecks
    ctx.strokeStyle = 'rgba(160,190,230,0.28)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 34; i++) {
      const x = water.range(6, W - 30);
      const y = water.range(368, H - 14);
      const w = water.range(10, 30);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 2.6, x + w, y);
      ctx.stroke();
    }
    boat(ctx, 300, 402, 0.82, '#f3e9d2', '#c75b4a', false);
    boat(ctx, 428, 412, 1.0, '#f3e9d2', '#c75b4a', !altered.has('emblem'));
    boat(ctx, 536, 396, 0.66, '#57c7b8', '#f3e9d2', false);
    pier(ctx, altered);
    // foreground rocks, bottom right
    ctx.fillStyle = '#141b33';
    ctx.beginPath();
    ctx.moveTo(470, 524);
    ctx.quadraticCurveTo(510, 478, 556, 486);
    ctx.quadraticCurveTo(592, 492, 604, 506);
    ctx.lineTo(604, 524);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,233,210,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(486, 512);
    ctx.quadraticCurveTo(528, 492, 570, 500);
    ctx.stroke();
    speckle(ctx, makeRandom(this.seed + 21), 0, 0, W, H, 260, '#ffffff', 0.05);
    vignette(ctx, W, H, 0.3);
  },
};

// Plate III — "The Observatory Garden". A domed tower, fountain, topiary and
// fireflies under a milky way. Eleven differences: a constellation star, the
// planet's little moon, the telescope's aim, a dark window, a fountain arc,
// a topiary ball, a bed of roses, the owl's eyes, an unlit path lantern, an
// armillary ring, and a lantern in the tree.

import { makeRandom } from '../random.js';
import {
  vGradient, circle, ellipse, glow, starField, paperLantern,
  windowPane, vignette, speckle, roundRectPath,
} from '../paint.js';

const CONSTELLATION = [
  [238, 64], [272, 92], [306, 78], [338, 110], [372, 96], [398, 128],
];

function observatory(ctx, altered) {
  const x = 118;
  // stone tower
  const stone = ctx.createLinearGradient(x - 52, 0, x + 52, 0);
  stone.addColorStop(0, '#4a4468');
  stone.addColorStop(0.55, '#5d5680');
  stone.addColorStop(1, '#3c3760');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(x - 52, 452);
  ctx.lineTo(x - 44, 216);
  ctx.lineTo(x + 44, 216);
  ctx.lineTo(x + 52, 452);
  ctx.closePath();
  ctx.fill();
  // stone courses
  ctx.strokeStyle = 'rgba(24,20,44,0.35)';
  ctx.lineWidth = 1.6;
  for (let y = 244; y < 452; y += 26) {
    ctx.beginPath();
    ctx.moveTo(x - 50 + (y - 216) * 0.03, y);
    ctx.lineTo(x + 50 - (y - 216) * 0.03, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    const y = 230 + row * 26;
    for (let i = 0; i < 3; i++) {
      const bx = x - 30 + i * 30 + (row % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx, y + 24);
      ctx.stroke();
    }
  }
  // ivy climbing the left side
  const ivy = makeRandom(99);
  for (let i = 0; i < 46; i++) {
    const t = ivy.next();
    const ix = x - 50 + ivy.range(0, 26) + t * 10;
    const iy = 448 - t * 210;
    circle(ctx, ix, iy, ivy.range(4, 8), ivy.chance(0.5) ? '#2e5d46' : '#3a7256');
  }
  // cornice and dome with its slit
  ctx.fillStyle = '#2e2a4e';
  ctx.fillRect(x - 52, 204, 104, 14);
  const dome = ctx.createLinearGradient(x - 54, 0, x + 54, 0);
  dome.addColorStop(0, '#3f6d7a');
  dome.addColorStop(0.5, '#57a8a0');
  dome.addColorStop(1, '#2e5566');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(x, 206, 54, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // dome ribs
  ctx.strokeStyle = 'rgba(20,40,50,0.4)';
  ctx.lineWidth = 2;
  for (const t of [-0.66, -0.33, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(x, 206, Math.abs(t) * 54, 54, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // the slit, open toward the upper right, telescope poking through;
  // in the twin the telescope aims higher (a difference)
  const aim = altered.has('telescope') ? -0.98 : -0.62;
  ctx.save();
  ctx.translate(x + 16, 168);
  ctx.rotate(aim);
  ctx.fillStyle = '#c9a45c';
  roundRectPath(ctx, -8, -9, 96, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#a8823f';
  ctx.fillRect(58, -9, 10, 18);
  ctx.fillRect(20, -9, 7, 18);
  ctx.fillStyle = '#2a2140';
  roundRectPath(ctx, 84, -11, 12, 22, 4);
  ctx.fill();
  circle(ctx, 96, 0, 7, '#9fd8e8');
  ctx.fillStyle = '#5d4763';
  ctx.fillRect(-18, -6, 12, 12);
  ctx.restore();
  // slit shadow over the dome where the tube emerges
  ctx.fillStyle = 'rgba(16,20,40,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + 6, 206);
  ctx.quadraticCurveTo(x + 20, 158, x + 44, 168);
  ctx.quadraticCurveTo(x + 34, 192, x + 30, 206);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, 148, 4, '#c9a45c');
  // windows and door; the upper window goes dark in the twin
  windowPane(ctx, x - 8, 248, 16, 22, !altered.has('window'));
  windowPane(ctx, x - 34, 316, 14, 19, true);
  windowPane(ctx, x + 22, 316, 14, 19, false);
  ctx.fillStyle = '#241c38';
  roundRectPath(ctx, x - 14, 398, 28, 54, 13);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  roundRectPath(ctx, x - 14, 398, 28, 54, 13);
  ctx.stroke();
  circle(ctx, x + 7, 428, 2.4, '#e8c87e');
  paperLantern(ctx, x + 30, 404, 9, '#f2b04e');
}

function topiary(ctx, x, groundY, s, ball) {
  ctx.fillStyle = '#5d4038';
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, groundY);
  ctx.lineTo(x + 15 * s, groundY);
  ctx.lineTo(x + 11 * s, groundY - 22 * s);
  ctx.lineTo(x - 11 * s, groundY - 22 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(x - 2.4 * s, groundY - 40 * s, 4.8 * s, 20 * s);
  // clipped cone of foliage, dotted with lighter leaves
  const rng = makeRandom(Math.round(x * 10 + groundY));
  ctx.fillStyle = '#2e5d46';
  ctx.beginPath();
  ctx.moveTo(x, groundY - 118 * s);
  ctx.quadraticCurveTo(x + 26 * s, groundY - 66 * s, x + 21 * s, groundY - 38 * s);
  ctx.lineTo(x - 21 * s, groundY - 38 * s);
  ctx.quadraticCurveTo(x - 26 * s, groundY - 66 * s, x, groundY - 118 * s);
  ctx.fill();
  for (let i = 0; i < 30; i++) {
    const t = rng.next();
    const ly = groundY - 42 * s - t * 70 * s;
    const half = (21 - t * 17) * s;
    circle(ctx, x + rng.range(-half, half), ly, rng.range(2.4, 4.6) * s,
      rng.chance(0.5) ? '#3a7256' : '#47855f');
  }
  if (ball) {
    circle(ctx, x, groundY - 126 * s, 13 * s, '#356a4e');
    for (let i = 0; i < 10; i++) {
      circle(ctx, x + rng.range(-10, 10) * s, groundY - 126 * s + rng.range(-9, 9) * s,
        rng.range(2, 3.6) * s, '#47855f');
    }
  }
}

function fountain(ctx, altered) {
  const cx = 408;
  const baseY = 458;
  // basin
  ctx.fillStyle = '#4a4468';
  ellipse(ctx, cx, baseY, 74, 17, '#4a4468');
  ellipse(ctx, cx, baseY - 4, 66, 13.5, '#7fb8d8');
  ellipse(ctx, cx, baseY - 5, 52, 9.5, '#a8d4ea');
  ctx.fillStyle = '#3c3760';
  ctx.fillRect(cx - 66, baseY, 132, 14);
  ellipse(ctx, cx, baseY + 14, 66, 10, '#332e54');
  // central column and upper bowl
  ctx.fillStyle = '#554e78';
  ctx.fillRect(cx - 7, baseY - 62, 14, 60);
  ellipse(ctx, cx, baseY - 62, 34, 8.5, '#554e78');
  ellipse(ctx, cx, baseY - 65, 28, 6.5, '#a8d4ea');
  circle(ctx, cx, baseY - 78, 7, '#c9a45c');
  // falling arcs; the left arc is missing in the twin
  ctx.strokeStyle = 'rgba(190,228,248,0.85)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const arc = (dir) => {
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 76);
    ctx.quadraticCurveTo(cx + dir * 34, baseY - 88, cx + dir * 46, baseY - 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + dir * 26, baseY - 64);
    ctx.quadraticCurveTo(cx + dir * 52, baseY - 58, cx + dir * 60, baseY - 8);
    ctx.stroke();
  };
  if (!altered.has('fountain')) arc(-1);
  arc(1);
  // sparkle where the water lands
  const rng = makeRandom(4242);
  for (let i = 0; i < 22; i++) {
    const x = cx + rng.range(-58, 58);
    const y = baseY - 8 + rng.range(-3, 5);
    circle(ctx, x, y, rng.range(0.9, 1.9), 'rgba(230,248,255,0.85)');
  }
  glow(ctx, cx, baseY - 40, 84, 'rgba(140,200,240,0.35)', 0.5);
}

function owl(ctx, x, y, eyesOpen) {
  ctx.fillStyle = '#4a3a56';
  ellipse(ctx, x, y, 15, 19, '#4a3a56');
  ellipse(ctx, x, y + 7, 9.5, 12, '#6b5578');
  circle(ctx, x, y - 17, 12, '#554368');
  // ear tufts
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 24); ctx.lineTo(x - 13, y - 34); ctx.lineTo(x - 5, y - 27);
  ctx.moveTo(x + 11, y - 24); ctx.lineTo(x + 13, y - 34); ctx.lineTo(x + 5, y - 27);
  ctx.closePath();
  ctx.fillStyle = '#554368';
  ctx.fill();
  // face discs
  circle(ctx, x - 5.4, y - 18, 5.6, '#d8c8e8');
  circle(ctx, x + 5.4, y - 18, 5.6, '#d8c8e8');
  if (eyesOpen) {
    circle(ctx, x - 5.4, y - 18, 2.7, '#f2b04e');
    circle(ctx, x + 5.4, y - 18, 2.7, '#f2b04e');
    circle(ctx, x - 5.4, y - 18, 1.3, '#141b33');
    circle(ctx, x + 5.4, y - 18, 1.3, '#141b33');
  } else {
    ctx.strokeStyle = '#2a2140';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 18); ctx.quadraticCurveTo(x - 5.4, y - 15.4, x - 1.8, y - 18);
    ctx.moveTo(x + 1.8, y - 18); ctx.quadraticCurveTo(x + 5.4, y - 15.4, x + 9, y - 18);
    ctx.stroke();
  }
  // beak and feet
  ctx.fillStyle = '#f2b04e';
  ctx.beginPath();
  ctx.moveTo(x - 2.6, y - 13.4);
  ctx.lineTo(x + 2.6, y - 13.4);
  ctx.lineTo(x, y - 9.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2b04e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 18); ctx.lineTo(x - 6, y + 22);
  ctx.moveTo(x + 6, y + 18); ctx.lineTo(x + 6, y + 22);
  ctx.stroke();
}

function pathLantern(ctx, x, groundY, lit) {
  ctx.fillStyle = '#241c38';
  ctx.fillRect(x - 2.6, groundY - 58, 5.2, 58);
  ctx.fillRect(x - 9, groundY - 66, 18, 5);
  if (lit) glow(ctx, x, groundY - 52, 34, 'rgba(255,214,140,0.6)', 0.65);
  circle(ctx, x, groundY - 52, 8.6, lit ? '#ffe9b8' : '#39406b');
  ctx.strokeStyle = '#241c38';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, groundY - 52, 8.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 13, groundY - 66);
  ctx.lineTo(x, groundY - 76);
  ctx.lineTo(x + 13, groundY - 66);
  ctx.closePath();
  ctx.fillStyle = '#2e2444';
  ctx.fill();
}

export const garden = {
  id: 'garden',
  title: 'The Observatory Garden',
  subtitle: 'Plate III · eleven differences',
  seconds: 210,
  seed: 3303,
  differences: [
    { id: 'planet-moon', x: 138, y: 66, r: 32, label: "the planet's little moon" },
    { id: 'constellation', x: 338, y: 110, r: 32, label: 'a constellation star' },
    { id: 'telescope', x: 186, y: 116, r: 40, label: "the telescope's aim" },
    { id: 'window', x: 118, y: 259, r: 32, label: 'the tower window' },
    { id: 'tree-lantern', x: 516, y: 300, r: 34, label: 'a lantern in the tree' },
    { id: 'owl', x: 548, y: 356, r: 34, label: "the owl's eyes" },
    { id: 'topiary', x: 238, y: 338, r: 36, label: 'the topiary ball' },
    { id: 'fountain', x: 364, y: 398, r: 38, label: 'a fountain arc' },
    { id: 'roses', x: 282, y: 472, r: 38, label: 'the rose bed' },
    { id: 'path-lantern', x: 332, y: 470, r: 34, label: 'a path lantern' },
    { id: 'armillary', x: 84, y: 452, r: 38, label: 'an armillary ring' },
  ],
  paint(ctx, W, H, altered) {
    const sky = makeRandom(this.seed);
    vGradient(ctx, 0, 0, W, 470, [
      [0, '#101736'], [0.6, '#1d2450'], [1, '#2e3468'],
    ]);
    starField(ctx, sky, W, 330, 210, 1);
    // milky way: a soft diagonal band of faint stars
    const mw = makeRandom(this.seed + 3);
    for (let i = 0; i < 320; i++) {
      const t = mw.next();
      const bx = 60 + t * 500;
      const by = 250 - t * 210 + mw.range(-34, 34) * (1 - Math.abs(t - 0.5));
      ctx.fillStyle = `rgba(210,220,255,${mw.range(0.08, 0.4).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, mw.range(0.5, 1.5), 0, Math.PI * 2);
      ctx.fill();
    }
    glow(ctx, 320, 130, 190, 'rgba(150,170,255,0.20)', 0.5);
    // crescent moon, top right
    glow(ctx, 536, 66, 74, 'rgba(246,236,210,0.5)', 0.55);
    ctx.beginPath();
    ctx.arc(536, 66, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#f6ecd2';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(548, 58, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#141b3d';
    ctx.fill();
    // ringed planet, top left, with a little moon (a difference)
    glow(ctx, 96, 84, 56, 'rgba(140,220,210,0.4)', 0.5);
    circle(ctx, 96, 84, 19, '#7fc8bc');
    ctx.save();
    ctx.beginPath();
    ctx.arc(96, 84, 19, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(46,120,110,0.55)';
    ctx.fillRect(74, 78, 44, 5);
    ctx.fillRect(74, 90, 44, 4);
    ctx.restore();
    ctx.strokeStyle = 'rgba(232,200,126,0.9)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(96, 88, 34, 9.5, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    if (!altered.has('planet-moon')) {
      circle(ctx, 138, 66, 6.4, '#d8c8e8');
      circle(ctx, 136, 64, 1.8, 'rgba(120,100,160,0.5)');
    }
    // constellation; one star is missing in the twin
    ctx.strokeStyle = 'rgba(190,205,255,0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    CONSTELLATION.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    CONSTELLATION.forEach(([x, y], i) => {
      if (altered.has('constellation') && i === 3) return;
      glow(ctx, x, y, 12, 'rgba(210,225,255,0.65)', 0.7);
      circle(ctx, x, y, 2.9, '#eef2ff');
    });
    // distant hills and village lights
    ctx.fillStyle = '#1d2450';
    ctx.beginPath();
    ctx.moveTo(0, 452);
    ctx.quadraticCurveTo(180, 392, 360, 428);
    ctx.quadraticCurveTo(500, 452, 604, 420);
    ctx.lineTo(604, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();
    const village = makeRandom(this.seed + 9);
    for (let i = 0; i < 26; i++) {
      const x = village.range(196, 596);
      const y = village.range(424, 452);
      ctx.fillStyle = `rgba(255,217,138,${village.range(0.35, 0.9).toFixed(2)})`;
      ctx.fillRect(x, y, 3, 4);
    }
    // lawn
    vGradient(ctx, 0, 446, W, H - 446, [[0, '#274a44'], [1, '#17322e']]);
    // winding stone path from the tower door to the fountain and beyond
    ctx.fillStyle = '#8a86a8';
    const stones = [
      [128, 466, 30], [168, 480, 34], [216, 490, 38], [272, 496, 42],
      [336, 500, 46], [408, 502, 50], [484, 500, 46], [552, 494, 40],
    ];
    for (const [sx, sy, sw] of stones) {
      ellipse(ctx, sx, sy, sw / 2, 8.5, '#8a86a8');
      ellipse(ctx, sx - 3, sy - 2, sw / 2 - 6, 5.5, '#a09cc0');
    }
    observatory(ctx, altered);
    // hedges behind the fountain
    ctx.fillStyle = '#21473c';
    for (const [hx, hy, hr] of [[300, 440, 42], [356, 448, 36], [466, 446, 40], [522, 438, 34]]) {
      circle(ctx, hx, hy, hr, '#21473c');
      circle(ctx, hx - hr * 0.5, hy + 8, hr * 0.7, '#265244');
    }
    fountain(ctx, altered);
    // topiary pair flanking the path; the left one's ball is a difference
    topiary(ctx, 238, 470, 1.05, !altered.has('topiary'));
    topiary(ctx, 560, 478, 0.9, true);
    // rose beds; the near bed turns white in the twin
    const bed = (cx, cy, w, color) => {
      ellipse(ctx, cx, cy + 8, w / 2, 13, '#1d3d33');
      const rng = makeRandom(Math.round(cx));
      for (let i = 0; i < 30; i++) {
        const x = cx + rng.range(-w / 2 + 8, w / 2 - 8);
        const y = cy + rng.range(-6, 10);
        circle(ctx, x, y, rng.range(3.4, 5.6), rng.chance(0.72) ? color : '#3a7256');
        if (rng.chance(0.4)) circle(ctx, x - 1.4, y - 1.6, 1.5, 'rgba(255,255,255,0.55)');
      }
    };
    bed(282, 466, 118, altered.has('roses') ? '#f3e9d2' : '#e86a7a');
    bed(486, 470, 96, '#c9a4e8');
    // path lanterns; the middle one is unlit in the twin
    pathLantern(ctx, 196, 496, true);
    pathLantern(ctx, 332, 522, !altered.has('path-lantern'));
    pathLantern(ctx, 508, 512, true);
    // armillary sphere on a plinth, foreground left; one ring differs
    ctx.fillStyle = '#3c3760';
    ctx.fillRect(66, 486, 36, 30);
    ctx.fillRect(60, 480, 48, 8);
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(84, 452, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(84, 452, 27, 10, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    if (!altered.has('armillary')) {
      ctx.beginPath();
      ctx.ellipse(84, 452, 10, 27, 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(66, 434);
    ctx.lineTo(102, 470);
    ctx.stroke();
    circle(ctx, 84, 452, 5, '#57c7b8');
    // the great tree, right side, with hanging lanterns and the owl
    ctx.strokeStyle = '#2a2140';
    ctx.lineCap = 'round';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(566, 500);
    ctx.quadraticCurveTo(556, 410, 548, 330);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(552, 372);
    ctx.quadraticCurveTo(516, 336, 486, 330);
    ctx.moveTo(550, 340);
    ctx.quadraticCurveTo(522, 306, 496, 296);
    ctx.moveTo(548, 332);
    ctx.quadraticCurveTo(574, 300, 596, 292);
    ctx.stroke();
    const canopy = makeRandom(777);
    for (let i = 0; i < 60; i++) {
      const a = canopy.range(0, Math.PI * 2);
      const r = canopy.range(0, 66);
      const x = 540 + Math.cos(a) * r * 1.12;
      const y = 286 + Math.sin(a) * r * 0.72;
      circle(ctx, x, y, canopy.range(13, 26),
        canopy.chance(0.5) ? '#21473c' : '#2a5a48');
    }
    for (let i = 0; i < 26; i++) {
      const a = canopy.range(0, Math.PI * 2);
      const r = canopy.range(0, 58);
      circle(ctx, 540 + Math.cos(a) * r * 1.12, 282 + Math.sin(a) * r * 0.7,
        canopy.range(3, 6), '#3a7a5c');
    }
    // hanging lanterns in the branches; one is missing in the twin
    const hang = (x, y, r, color) => {
      ctx.strokeStyle = 'rgba(20,16,30,0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y - 26);
      ctx.lineTo(x, y - r - 3);
      ctx.stroke();
      paperLantern(ctx, x, y, r, color);
    };
    hang(496, 330, 11, '#e86a7a');
    if (!altered.has('tree-lantern')) hang(516, 300, 10, '#f2b04e');
    hang(572, 322, 11, '#57c7b8');
    // owl on the low branch; its eyes close in the twin
    ctx.strokeStyle = '#2a2140';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(512, 392);
    ctx.quadraticCurveTo(544, 384, 576, 390);
    ctx.stroke();
    owl(ctx, 548, 362, !altered.has('owl'));
    // fireflies drifting over the lawn
    const flies = makeRandom(this.seed + 31);
    for (let i = 0; i < 34; i++) {
      const x = flies.range(16, W - 16);
      const y = flies.range(360, 506);
      glow(ctx, x, y, 9, 'rgba(220,255,170,0.55)', 0.55);
      circle(ctx, x, y, 1.7, '#eaffb0');
    }
    speckle(ctx, makeRandom(this.seed + 41), 0, 446, W, H - 446, 170, '#ffffff', 0.05);
    vignette(ctx, W, H, 0.3);
  },
};

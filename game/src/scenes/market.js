// Plate II — "The Night Market". Three stalls under string lights, a clock
// tower behind. Nine differences: an awning stripe, a lantern's colour, a
// missing jar, one green apple, the sign's emblem, the awning cat, one bulb,
// a hat band, and the clock's hands.

import { makeRandom } from '../random.js';
import {
  vGradient, circle, ellipse, glow, starField, moon, paperLantern,
  stringLights, vignette, speckle, roundRectPath,
} from '../paint.js';

const BULBS = ['#ffd98a', '#e86a7a', '#57c7b8', '#ffd98a', '#f2b04e', '#e86a7a', '#57c7b8', '#ffd98a', '#f2b04e'];

function stall(ctx, x, w, awningA, awningB, stripeSwap) {
  const counterY = 404;
  const awnY = 238;
  // side posts
  ctx.fillStyle = '#3a2a34';
  ctx.fillRect(x + 4, awnY + 30, 7, counterY - awnY);
  ctx.fillRect(x + w - 11, awnY + 30, 7, counterY - awnY);
  // warm interior glow behind the goods
  const g = ctx.createLinearGradient(x, awnY + 40, x, counterY);
  g.addColorStop(0, 'rgba(255,205,130,0.30)');
  g.addColorStop(1, 'rgba(255,170,90,0.05)');
  ctx.fillStyle = g;
  ctx.fillRect(x + 8, awnY + 44, w - 16, counterY - awnY - 44);
  // back shelf
  ctx.fillStyle = '#4a3444';
  ctx.fillRect(x + 12, 336, w - 24, 6);
  // counter with panelled front
  ctx.fillStyle = '#5d4038';
  ctx.fillRect(x, counterY, w, 14);
  ctx.fillStyle = '#4a322e';
  ctx.fillRect(x + 4, counterY + 14, w - 8, 40);
  ctx.strokeStyle = 'rgba(20,14,20,0.55)';
  ctx.lineWidth = 2;
  const panels = 3;
  for (let i = 0; i < panels; i++) {
    const px = x + 12 + i * ((w - 24) / panels);
    ctx.strokeRect(px, counterY + 20, (w - 24) / panels - 8, 28);
  }
  // striped canopy: one sloped sheet clipped to a trapezoid, vertical bands
  // inside it, and a scalloped valance along the front edge
  const stripes = 7;
  const sw = (w + 22) / stripes;
  const stripeColor = (i) => {
    if (stripeSwap === i) return '#e86a7a';
    return i % 2 === 0 ? awningA : awningB;
  };
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 12, awnY);
  ctx.lineTo(x + w - 12, awnY);
  ctx.lineTo(x + w + 11, awnY + 36);
  ctx.lineTo(x - 11, awnY + 36);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = stripeColor(i);
    ctx.fillRect(x - 11 + i * sw, awnY - 2, sw + 1, 42);
  }
  const shade = ctx.createLinearGradient(x, awnY, x, awnY + 38);
  shade.addColorStop(0, 'rgba(255,255,255,0.14)');
  shade.addColorStop(1, 'rgba(20,12,30,0.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - 11, awnY - 2, w + 22, 42);
  ctx.restore();
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = stripeColor(i);
    ctx.beginPath();
    ctx.arc(x - 11 + (i + 0.5) * sw, awnY + 36, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,16,30,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 11, awnY + 36);
  ctx.lineTo(x + w + 11, awnY + 36);
  ctx.stroke();
  // ridge cap
  ctx.fillStyle = 'rgba(20,16,30,0.35)';
  ctx.fillRect(x + w * 0.2, awnY - 4, w * 0.6, 6);
}

function signBoard(ctx, cx, cy, emblem) {
  ctx.strokeStyle = 'rgba(20,16,30,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy - 26); ctx.lineTo(cx - 16, cy - 14);
  ctx.moveTo(cx + 16, cy - 26); ctx.lineTo(cx + 16, cy - 14);
  ctx.stroke();
  ctx.fillStyle = '#2e2444';
  roundRectPath(ctx, cx - 26, cy - 14, 52, 40, 7);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  roundRectPath(ctx, cx - 26, cy - 14, 52, 40, 7);
  ctx.stroke();
  if (emblem === 'moon') {
    ctx.beginPath();
    ctx.arc(cx - 2, cy + 6, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#f2b04e';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 3.5, cy + 3, 9.4, 0, Math.PI * 2);
    ctx.fillStyle = '#2e2444';
    ctx.fill();
    circle(ctx, cx + 13, cy - 4, 2, '#f3e9d2');
  } else if (emblem === 'star') {
    ctx.fillStyle = '#f2b04e';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 13 : 5.6;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + 6 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'fish') {
    ctx.fillStyle = '#57c7b8';
    ellipse(ctx, cx - 2, cy + 6, 15, 7.5, '#57c7b8');
    ctx.beginPath();
    ctx.moveTo(cx + 11, cy + 6);
    ctx.lineTo(cx + 20, cy - 2);
    ctx.lineTo(cx + 20, cy + 14);
    ctx.closePath();
    ctx.fill();
    circle(ctx, cx - 9, cy + 4, 1.8, '#14203a');
  } else { // flower
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(ctx, cx + Math.cos(a) * 8, cy + 6 + Math.sin(a) * 8, 6, 4.4, '#e86a7a', a);
    }
    circle(ctx, cx, cy + 6, 4.6, '#f2b04e');
  }
}

function jar(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  roundRectPath(ctx, x - 9 * s, y - 24 * s, 18 * s, 24 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.fillRect(x - 6 * s, y - 21 * s, 4 * s, 17 * s);
  ctx.fillStyle = '#8a6a44';
  ctx.fillRect(x - 7 * s, y - 28 * s, 14 * s, 5 * s);
}

function fruitPile(ctx, cx, baseY, color, greenOne) {
  // pyramid of round fruit in a crate
  ctx.fillStyle = '#6b4a34';
  ctx.fillRect(cx - 34, baseY - 6, 68, 12);
  const rows = [5, 4, 3];
  let n = 0;
  rows.forEach((count, r) => {
    for (let i = 0; i < count; i++) {
      const x = cx + (i - (count - 1) / 2) * 14.5;
      const y = baseY - 12 - r * 11.5;
      const c = greenOne === n ? '#8fce62' : color;
      circle(ctx, x, y, 7.6, c);
      circle(ctx, x - 2.4, y - 2.6, 2.2, 'rgba(255,255,255,0.5)');
      ctx.strokeStyle = '#4a3220';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.quadraticCurveTo(x + 2, y - 11, x + 5, y - 11);
      ctx.stroke();
      n++;
    }
  });
}

function figure(ctx, x, groundY, s, cloak, hatBand) {
  // a cloaked market-goer seen from behind, hat with a coloured band
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x, groundY - 108 * s);
  ctx.quadraticCurveTo(x + 24 * s, groundY - 96 * s, x + 27 * s, groundY);
  ctx.lineTo(x - 27 * s, groundY);
  ctx.quadraticCurveTo(x - 24 * s, groundY - 96 * s, x, groundY - 108 * s);
  ctx.fill();
  // shoulder fold shading
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 6 * s, groundY - 100 * s);
  ctx.quadraticCurveTo(x + 24 * s, groundY - 92 * s, x + 27 * s, groundY);
  ctx.lineTo(x + 12 * s, groundY);
  ctx.closePath();
  ctx.fill();
  // head + hat
  circle(ctx, x, groundY - 114 * s, 11 * s, '#caa27e');
  ellipse(ctx, x, groundY - 120 * s, 21 * s, 5.4 * s, '#2e2444');
  ctx.fillStyle = '#3a2f56';
  roundRectPath(ctx, x - 12 * s, groundY - 140 * s, 24 * s, 21 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = hatBand;
  ctx.fillRect(x - 12 * s, groundY - 126 * s, 24 * s, 6 * s);
  // basket on one arm
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath();
  ctx.moveTo(x + 22 * s, groundY - 62 * s);
  ctx.lineTo(x + 44 * s, groundY - 62 * s);
  ctx.lineTo(x + 40 * s, groundY - 38 * s);
  ctx.lineTo(x + 26 * s, groundY - 38 * s);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x + 29 * s, groundY - 64 * s, 5.4 * s, '#e86a7a');
  circle(ctx, x + 38 * s, groundY - 64 * s, 5.4 * s, '#f2b04e');
}

function awningCat(ctx, x, y) {
  // cat loafing on the awning ridge, tail hanging over the edge
  ctx.fillStyle = '#141b33';
  ellipse(ctx, x, y - 6, 24, 10, '#141b33');
  circle(ctx, x + 20, y - 13, 9.5, '#141b33');
  ctx.beginPath();
  ctx.moveTo(x + 13, y - 19); ctx.lineTo(x + 15, y - 28); ctx.lineTo(x + 19, y - 20);
  ctx.moveTo(x + 22, y - 20); ctx.lineTo(x + 26, y - 28); ctx.lineTo(x + 28, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#141b33';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 8);
  ctx.quadraticCurveTo(x - 34, y + 2, x - 30, y + 20);
  ctx.stroke();
  circle(ctx, x + 24, y - 14, 1.6, '#f2b04e');
}

export const market = {
  id: 'market',
  title: 'The Night Market',
  subtitle: 'Plate II · nine differences',
  seconds: 180,
  seed: 2202,
  differences: [
    { id: 'bulb', x: 110, y: 150, r: 32, label: 'one bulb on the string' },
    { id: 'clock', x: 539, y: 142, r: 34, label: 'the clock hands' },
    { id: 'cat', x: 302, y: 230, r: 38, label: 'the cat on the awning' },
    { id: 'awning', x: 352, y: 262, r: 36, label: 'an awning stripe' },
    { id: 'lantern', x: 64, y: 308, r: 34, label: "the left stall's lantern" },
    { id: 'sign', x: 302, y: 316, r: 34, label: "the middle stall's sign" },
    { id: 'jar', x: 489, y: 322, r: 32, label: 'a jar on the shelf' },
    { id: 'apple', x: 89, y: 374, r: 34, label: 'one apple in the pile' },
    { id: 'hat', x: 168, y: 398, r: 36, label: "the shopper's hat band" },
  ],
  paint(ctx, W, H, altered) {
    const sky = makeRandom(this.seed);
    const ground = makeRandom(this.seed + 5);
    vGradient(ctx, 0, 0, W, 470, [
      [0, '#141b3d'], [0.55, '#2c2a58'], [1, '#4a3462'],
    ]);
    starField(ctx, sky, W, 210, 110, 0.85);
    moon(ctx, 84, 72, 27);
    // rooftops silhouette behind the stalls
    ctx.fillStyle = '#262e5c';
    const roofs = [[0, 196, 120], [96, 168, 130], [210, 190, 110], [400, 176, 120], [496, 200, 108]];
    for (const [rx, ry, rw] of roofs) {
      ctx.fillRect(rx, ry, rw, 470 - ry);
      ctx.beginPath();
      ctx.moveTo(rx - 6, ry);
      ctx.lineTo(rx + rw / 2, ry - 34);
      ctx.lineTo(rx + rw + 6, ry);
      ctx.closePath();
      ctx.fill();
    }
    // a few far windows
    for (const [wx, wy] of [[40, 230], [150, 214], [262, 238], [446, 222], [556, 244]]) {
      ctx.fillStyle = 'rgba(255,217,138,0.75)';
      ctx.fillRect(wx, wy, 8, 11);
    }
    // clock tower, right of centre behind the stalls; hands are a difference
    ctx.fillStyle = '#2e3468';
    ctx.fillRect(516, 118, 46, 340);
    ctx.fillStyle = 'rgba(255,217,138,0.8)';
    ctx.fillRect(534, 196, 9, 14);
    ctx.fillRect(534, 238, 9, 14);
    ctx.fillStyle = '#3a2f56';
    ctx.beginPath();
    ctx.moveTo(508, 118);
    ctx.lineTo(539, 74);
    ctx.lineTo(570, 118);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 539, 70, 3.4, '#c9a45c');
    glow(ctx, 539, 142, 40, 'rgba(255,220,150,0.5)', 0.55);
    circle(ctx, 539, 142, 21, '#f3e9d2');
    ctx.strokeStyle = '#2a2140';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(539, 142, 21, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(539 + Math.cos(a) * 16.5, 142 + Math.sin(a) * 16.5);
      ctx.lineTo(539 + Math.cos(a) * 19, 142 + Math.sin(a) * 19);
      ctx.stroke();
    }
    const hands = altered.has('clock') ? [4.35, 4] : [10.16, 2];
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(539, 142);
    ctx.lineTo(539 + Math.cos((hands[0] / 12) * Math.PI * 2 - Math.PI / 2) * 11,
               142 + Math.sin((hands[0] / 12) * Math.PI * 2 - Math.PI / 2) * 11);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(539, 142);
    ctx.lineTo(539 + Math.cos((hands[1] / 12) * Math.PI * 2 - Math.PI / 2) * 16,
               142 + Math.sin((hands[1] / 12) * Math.PI * 2 - Math.PI / 2) * 16);
    ctx.stroke();
    circle(ctx, 539, 142, 2.6, '#2a2140');
    // string lights across the top; one bulb changes colour in the twin
    const bulbs = BULBS.map((c, i) => (altered.has('bulb') && i === 3 ? '#8fce62' : c));
    stringLights(ctx, -6, 128, 302, 92, 40, 9, bulbs, sky);
    stringLights(ctx, 302, 92, 610, 132, 40, 9, BULBS, sky);
    // plaza ground with cobbles and warm light pools
    vGradient(ctx, 0, 452, W, H - 452, [[0, '#3a2f52'], [1, '#241c3c']]);
    for (const cx of [115, 302, 489]) {
      glow(ctx, cx, 470, 120, 'rgba(255,190,110,0.35)', 0.5);
    }
    ctx.strokeStyle = 'rgba(160,150,200,0.16)';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 4; row++) {
      const y = 466 + row * 17;
      for (let i = 0; i < 12; i++) {
        const x = 14 + i * 52 + (row % 2) * 26;
        ctx.beginPath();
        ctx.ellipse(x, y, 24, 6.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // a puddle catching the moon
    ellipse(ctx, 452, 502, 52, 9, 'rgba(120,150,220,0.30)');
    ellipse(ctx, 452, 500, 30, 5, 'rgba(246,236,210,0.35)');
    // the three stalls
    stall(ctx, 30, 170, '#e86a7a', '#f3e9d2', -1);
    stall(ctx, 217, 170, '#57c7b8', '#f3e9d2', altered.has('awning') ? 5 : -1);
    stall(ctx, 404, 170, '#f2b04e', '#f3e9d2', -1);
    // left stall: fruit piles and hanging lanterns (one changes colour)
    fruitPile(ctx, 82, 398, '#e86a4a', altered.has('apple') ? 7 : -1);
    fruitPile(ctx, 152, 398, '#f2b04e', -1);
    jar(ctx, 52, 336, 0.9, '#57c7b8');
    jar(ctx, 84, 336, 0.9, '#e86a7a');
    jar(ctx, 116, 336, 0.9, '#f2b04e');
    jar(ctx, 148, 336, 0.9, '#8fce62');
    jar(ctx, 178, 336, 0.9, '#7a6fd0');
    paperLantern(ctx, 64, 308, 14, altered.has('lantern') ? '#f2b04e' : '#e86a7a');
    paperLantern(ctx, 168, 308, 12, '#57c7b8');
    signBoard(ctx, 115, 316, 'fish');
    // middle stall: bread, cheese wheels, fabric bolts; sign emblem differs
    for (let i = 0; i < 4; i++) {
      ellipse(ctx, 248 + i * 34, 388, 15, 9, '#d9a05f');
      ctx.strokeStyle = 'rgba(120,74,40,0.7)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(240 + i * 34, 384); ctx.lineTo(248 + i * 34, 380);
      ctx.moveTo(250 + i * 34, 384); ctx.lineTo(258 + i * 34, 380);
      ctx.stroke();
    }
    circle(ctx, 262, 322, 15, '#f2c14e');
    circle(ctx, 262, 322, 15, 'rgba(0,0,0,0)');
    ctx.fillStyle = '#e0aa3e';
    ctx.beginPath();
    ctx.arc(262, 322, 15, 0.3, Math.PI - 0.3);
    ctx.lineTo(262, 322);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const colors = ['#e86a7a', '#57c7b8', '#7a6fd0', '#f2b04e'];
      ctx.fillStyle = colors[i];
      roundRectPath(ctx, 300 + i * 22, 306, 17, 30, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(300 + i * 22, 306, 5, 30);
    }
    paperLantern(ctx, 248, 308, 12, '#f2b04e');
    paperLantern(ctx, 358, 308, 12, '#e86a7a');
    signBoard(ctx, 302, 316, altered.has('sign') ? 'star' : 'moon');
    if (!altered.has('cat')) awningCat(ctx, 302, 240);
    // right stall: shelf of jars (one missing in the twin), flower buckets
    const jarColors = ['#e86a7a', '#57c7b8', '#f2b04e', '#7a6fd0', '#8fce62'];
    jarColors.forEach((c, i) => {
      if (altered.has('jar') && i === 2) return;
      jar(ctx, 437 + i * 26, 336, 1.0, c);
    });
    for (let b = 0; b < 3; b++) {
      const bx = 438 + b * 52;
      ctx.fillStyle = '#4a5a7a';
      ctx.beginPath();
      ctx.moveTo(bx - 16, 404);
      ctx.lineTo(bx + 16, 404);
      ctx.lineTo(bx + 12, 372);
      ctx.lineTo(bx - 12, 372);
      ctx.closePath();
      ctx.fill();
      const petal = ['#e86a7a', '#f2b04e', '#c9a4e8'][b];
      for (let f = 0; f < 5; f++) {
        const fx = bx - 12 + f * 6;
        const fy = 362 - (f % 2) * 7;
        ctx.strokeStyle = '#3f7a4a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bx, 376);
        ctx.lineTo(fx, fy + 5);
        ctx.stroke();
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          circle(ctx, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.6, petal);
        }
        circle(ctx, fx, fy, 2.6, '#ffe9b8');
      }
    }
    paperLantern(ctx, 436, 308, 12, '#57c7b8');
    paperLantern(ctx, 544, 308, 13, '#f2b04e');
    signBoard(ctx, 489, 316, 'flower');
    // shoppers in the plaza; one hat band changes colour
    figure(ctx, 168, 512, 0.92, '#3f4a6b', altered.has('hat') ? '#57c7b8' : '#e86a7a');
    figure(ctx, 398, 518, 1.0, '#5d3a52', '#f2b04e');
    // crates and sacks at the edges
    ctx.fillStyle = '#6b4a34';
    ctx.fillRect(16, 462, 42, 42);
    ctx.strokeStyle = 'rgba(40,26,20,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(19, 465, 36, 36);
    ctx.beginPath();
    ctx.moveTo(19, 465); ctx.lineTo(55, 501);
    ctx.moveTo(55, 465); ctx.lineTo(19, 501);
    ctx.stroke();
    ellipse(ctx, 566, 492, 26, 20, '#7a6a52');
    ellipse(ctx, 566, 474, 15, 9, '#8a7a5e');
    speckle(ctx, ground, 0, 452, W, H - 452, 150, '#ffffff', 0.05);
    vignette(ctx, W, H, 0.3);
  },
};

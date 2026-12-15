// Shared painting helpers: skies, moons, lanterns, water, glow. Each scene
// composes these into its own picture; nothing here knows about differences.

export function vGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function starField(ctx, rng, w, maxY, count, bright = 1) {
  for (let i = 0; i < count; i++) {
    const x = rng.range(2, w - 2);
    const y = rng.range(2, maxY);
    const r = rng.range(0.6, 1.9);
    const a = rng.range(0.25, 0.95) * bright;
    ctx.fillStyle = `rgba(243,233,210,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.55) { // a few stars get a cross sparkle
      ctx.strokeStyle = `rgba(243,233,210,${(a * 0.55).toFixed(3)})`;
      ctx.lineWidth = 1;
      const s = r * 3.4;
      ctx.beginPath();
      ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
      ctx.moveTo(x, y - s); ctx.lineTo(x, y + s);
      ctx.stroke();
    }
  }
}

export function moon(ctx, x, y, r, tint = '#f6ecd2') {
  glow(ctx, x, y, r * 3.4, 'rgba(246,236,210,0.55)', 0.5);
  circle(ctx, x, y, r, tint);
  // soft craters, fixed offsets so both panels agree
  const craters = [[-0.34, -0.18, 0.16], [0.22, 0.3, 0.12], [0.42, -0.34, 0.09], [-0.1, 0.48, 0.08]];
  for (const [dx, dy, dr] of craters) {
    circle(ctx, x + dx * r, y + dy * r, dr * r, 'rgba(196,178,140,0.35)');
  }
  // terminator shading on the lower-left limb
  const g = ctx.createRadialGradient(x - r * 0.5, y + r * 0.55, r * 0.2, x, y, r * 1.25);
  g.addColorStop(0, 'rgba(120,110,140,0.28)');
  g.addColorStop(0.55, 'rgba(120,110,140,0)');
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// A hanging paper lantern: ribbed oval, cap and tassel, warm core.
export function paperLantern(ctx, x, y, r, color, core = '#ffe9b8') {
  glow(ctx, x, y, r * 2.6, 'rgba(255,205,120,0.5)', 0.55);
  ellipse(ctx, x, y, r * 0.82, r, color);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.clip();
  ellipse(ctx, x, y, r * 0.42, r * 0.62, core);
  ctx.strokeStyle = 'rgba(90,40,30,0.35)';
  ctx.lineWidth = 1;
  for (const t of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(t) * r * 0.82 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 4);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 4);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 3);
  ctx.lineTo(x, y + r + 11);
  ctx.stroke();
  circle(ctx, x, y + r + 13, 2.2, '#c9a45c');
}

// A string of small bulbs sagging between two points.
export function stringLights(ctx, x1, y1, x2, y2, sag, bulbs, colors, rng) {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + sag;
  ctx.strokeStyle = 'rgba(20,16,30,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  for (let i = 0; i < bulbs; i++) {
    const t = bulbs === 1 ? 0.5 : i / (bulbs - 1);
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    const color = colors[i % colors.length];
    ctx.strokeStyle = 'rgba(20,16,30,0.85)';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + 5);
    ctx.stroke();
    glow(ctx, px, py + 9, 13, 'rgba(255,214,140,0.6)', 0.5);
    circle(ctx, px, py + 9, 3.6, color);
    circle(ctx, px - 1, py + 7.6, 1.2, 'rgba(255,255,255,0.85)');
  }
  void rng;
}

// A lit (or dark) window with frame and cross muntins.
export function windowPane(ctx, x, y, w, h, lit, warm = '#ffd98a') {
  ctx.fillStyle = '#2a2140';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (lit) {
    glow(ctx, x + w / 2, y + h / 2, w * 1.5, 'rgba(255,205,120,0.45)', 0.5);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#ffe9b8');
    g.addColorStop(1, warm);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = '#232a4a';
  }
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(42,33,64,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// Triangular bunting flags along a sagging line.
export function bunting(ctx, x1, y1, x2, y2, sag, flags, colors) {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + sag;
  ctx.strokeStyle = 'rgba(24,20,36,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const point = (t) => [
    (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
  ];
  for (let i = 0; i < flags; i++) {
    const t0 = i / flags + 0.012;
    const t1 = (i + 1) / flags - 0.012;
    const [ax, ay] = point(t0);
    const [bx, by] = point(t1);
    const cx = (ax + bx) / 2;
    const cy = Math.max(ay, by) + 17;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();
  }
}

// Horizontal reflection streaks on water under a light source.
export function reflectionStreaks(ctx, rng, cx, y0, y1, spread, color, count) {
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const y = y0 + (y1 - y0) * t + rng.range(-2, 2);
    const w = spread * (0.25 + t * 0.9) * rng.range(0.5, 1.15);
    const x = cx + rng.range(-spread, spread) * (0.3 + t * 0.7) - w / 2;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.34 * (1 - t * 0.55) * rng.range(0.6, 1);
    roundRectPath(ctx, x, y, w, 2.4, 1.2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A soft dark vignette so panels feel like plates in an atlas.
export function vignette(ctx, w, h, strength = 0.32) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.78);
  g.addColorStop(0, 'rgba(6,8,20,0)');
  g.addColorStop(1, `rgba(6,8,20,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// Grain speckle over a region, deterministic per seed.
export function speckle(ctx, rng, x, y, w, h, count, color, alpha) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * rng.range(0.4, 1);
    ctx.fillRect(x + rng.range(0, w), y + rng.range(0, h), rng.range(1, 2.4), rng.range(1, 2.4));
  }
  ctx.globalAlpha = 1;
}

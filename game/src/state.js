// Game state and rules: screens, the hunt itself (finds, mistakes, hints,
// combo, moonlight timer), scoring and stars. Rendering reads this; input
// writes to it. Time is always passed in, never read from the wall, so a
// staged screenshot frame is exact.

import { SCENES } from './scenes/index.js';
import { TUNING, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y } from './config.js';
import { clamp } from './random.js';

export class Game {
  constructor(sound) {
    this.sound = sound;
    this.screen = 'menu'; // menu | playing | paused | complete | failed
    this.helpOpen = false;
    this.sceneIndex = 0;
    this.scene = SCENES[0];
    this.stars = [0, 0, 0];
    this.bestScores = [0, 0, 0];
    this.unlocked = 1;
    this.loadProgress();
    this.resetRun(0);
    this.moth = { x: 640, y: 300, tx: 640, ty: 300, flap: 0 };
    this.cursor = { panel: 0, x: 302, y: 262, visible: false };
    this.pointer = { x: 640, y: 360, inside: false };
    this.lensOn = false;
    this.lastTickSecond = -1;
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem('moth-and-moonlight');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data.stars)) this.stars = data.stars.slice(0, 3);
      if (Array.isArray(data.bestScores)) this.bestScores = data.bestScores.slice(0, 3);
      if (Number.isFinite(data.unlocked)) this.unlocked = clamp(data.unlocked, 1, 3);
    } catch { /* private mode: progress just lives for the session */ }
  }

  saveProgress() {
    try {
      localStorage.setItem('moth-and-moonlight', JSON.stringify({
        stars: this.stars, bestScores: this.bestScores, unlocked: this.unlocked,
      }));
    } catch { /* see loadProgress */ }
  }

  resetRun(now) {
    this.found = new Set();
    this.foundAt = new Map();
    this.score = 0;
    this.combo = 1;
    this.comboExpiresAt = 0;
    this.mistakes = 0;
    this.hintsLeft = TUNING.hintsPerScene;
    this.hintsUsed = 0;
    this.timeLeftMs = this.scene.seconds * 1000;
    this.hintTarget = null;
    this.wrongMarks = [];
    this.floaters = [];
    this.sparkles = [];
    this.shakeUntil = 0;
    this.shakePanel = 0;
    this.finishedAt = 0;
    this.timeBonus = 0;
    this.earnedStars = 0;
    void now;
  }

  startScene(index, now) {
    this.sceneIndex = clamp(index, 0, SCENES.length - 1);
    this.scene = SCENES[this.sceneIndex];
    this.resetRun(now);
    this.screen = 'playing';
    this.helpOpen = false;
    this.lastTickSecond = -1;
  }

  get total() { return this.scene.differences.length; }
  get foundCount() { return this.found.size; }
  get remaining() { return this.total - this.found.size; }

  differenceAt(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const d of this.scene.differences) {
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= Math.max(d.r, TUNING.minHitRadius) && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    return best;
  }

  // A click (or keyboard mark) at panel-local x, y. Returns what happened.
  guess(panel, x, y, now) {
    if (this.screen !== 'playing' || this.helpOpen) return 'ignored';
    const hit = this.differenceAt(x, y);
    if (hit && this.found.has(hit.id)) return 'already';
    if (hit) {
      if (now <= this.comboExpiresAt) {
        this.combo = Math.min(TUNING.comboMax, this.combo + 1);
      } else {
        this.combo = 1;
      }
      this.comboExpiresAt = now + TUNING.comboWindowMs;
      const points = TUNING.pointsPerFind * this.combo;
      this.score += points;
      this.found.add(hit.id);
      this.foundAt.set(hit.id, now);
      this.floaters.push({
        x, y: y - 34, panel, at: now,
        text: this.combo > 1 ? `+${points}  ×${this.combo}` : `+${points}`,
        color: '#ffe9b8',
      });
      this.burst(x, y, panel, now);
      this.moth.tx = (panel === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X) + x + 30;
      this.moth.ty = PANEL_Y + y - 38;
      if (this.hintTarget && this.hintTarget.id === hit.id) this.hintTarget = null;
      this.sound.find(this.combo);
      if (this.remaining === 0) this.complete(now);
      return 'found';
    }
    // wrong guess: time penalty, combo lost, a red cross where they clicked
    this.mistakes += 1;
    this.combo = 1;
    this.comboExpiresAt = 0;
    this.timeLeftMs = Math.max(0, this.timeLeftMs - TUNING.wrongPenaltySeconds * 1000);
    this.wrongMarks.push({ x, y, panel, at: now });
    this.floaters.push({
      x, y: y - 30, panel, at: now,
      text: `−${TUNING.wrongPenaltySeconds}s`, color: '#ff9aa8',
    });
    this.shakeUntil = now + 320;
    this.shakePanel = panel;
    this.sound.wrong();
    if (this.timeLeftMs <= 0) this.fail(now);
    return 'wrong';
  }

  useHint(now) {
    if (this.screen !== 'playing' || this.helpOpen) return false;
    if (this.hintsLeft <= 0 || this.remaining === 0) return false;
    if (this.hintTarget && now < this.hintTarget.until) return false;
    const unfound = this.scene.differences.filter((d) => !this.found.has(d.id));
    // hint the difference the player has been looking past longest: the one
    // nearest the middle of the frame reads as fair, never a corner giveaway
    const target = unfound.reduce((a, b) => {
      const da = Math.hypot(a.x - 302, a.y - 262);
      const db = Math.hypot(b.x - 302, b.y - 262);
      return db < da ? b : a;
    });
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - TUNING.hintCost);
    this.hintTarget = { id: target.id, x: target.x, y: target.y, until: now + TUNING.hintPulseMs, at: now };
    this.floaters.push({
      x: target.x, y: target.y - 52, panel: 1, at: now,
      text: `hint −${TUNING.hintCost}`, color: '#a8e6ff',
    });
    this.sound.hint();
    return true;
  }

  burst(x, y, panel, now) {
    const colors = ['#ffe9b8', '#7fe0a8', '#57c7b8', '#f2b04e', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + (i % 5) * 0.21;
      const speed = 0.05 + (i % 7) * 0.016;
      this.sparkles.push({
        x, y, panel, at: now, life: 620 + (i % 5) * 90,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.035,
        r: 1.8 + (i % 4) * 0.8, color: colors[i % colors.length],
      });
    }
  }

  complete(now) {
    this.screen = 'complete';
    this.finishedAt = now;
    this.timeBonus = Math.ceil(this.timeLeftMs / 1000) * 10;
    this.score += this.timeBonus;
    let stars = 1;
    if (this.mistakes <= 2) stars += 1;
    if (this.hintsUsed === 0 && this.timeLeftMs > this.scene.seconds * 220) stars += 1;
    this.earnedStars = stars;
    this.stars[this.sceneIndex] = Math.max(this.stars[this.sceneIndex], stars);
    this.bestScores[this.sceneIndex] = Math.max(this.bestScores[this.sceneIndex], this.score);
    this.unlocked = Math.max(this.unlocked, Math.min(SCENES.length, this.sceneIndex + 2));
    this.saveProgress();
    this.sound.fanfare();
  }

  fail(now) {
    this.screen = 'failed';
    this.finishedAt = now;
    this.sound.fail();
  }

  update(now, dtMs) {
    if (this.screen === 'playing' && !this.helpOpen) {
      this.timeLeftMs -= dtMs;
      if (this.combo > 1 && now > this.comboExpiresAt) this.combo = 1;
      const secondsLeft = Math.ceil(this.timeLeftMs / 1000);
      if (secondsLeft <= 10 && secondsLeft > 0 && secondsLeft !== this.lastTickSecond) {
        this.lastTickSecond = secondsLeft;
        this.sound.tick();
      }
      if (this.timeLeftMs <= 0) {
        this.timeLeftMs = 0;
        this.fail(now);
      }
    }
    // transient effects age out
    this.wrongMarks = this.wrongMarks.filter((m) => now - m.at < 700);
    this.floaters = this.floaters.filter((f) => now - f.at < 1300);
    this.sparkles = this.sparkles.filter((s) => now - s.at < s.life);
    if (this.hintTarget && now > this.hintTarget.until) this.hintTarget = null;
    // the moth drifts toward its target with a lazy flutter
    const m = this.moth;
    m.flap += dtMs * 0.02;
    m.x += (m.tx - m.x) * Math.min(1, dtMs * 0.004);
    m.y += (m.ty - m.y) * Math.min(1, dtMs * 0.004);
  }
}

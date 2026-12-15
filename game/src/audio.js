// Synthesised sound: no audio files, everything is oscillators and filtered
// noise. A soft night pad and water hush underneath; pentatonic chimes that
// climb with the combo on each find; a low thud for a wrong guess; a shimmer
// for the hint; ticks when the moonlight runs low; a small fanfare to finish.

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class SoundBoard {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambientNodes = [];
  }

  // Browsers only allow audio after a gesture; call this from the first click.
  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.startAmbient();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.9;
  }

  tone(freq, { type = 'sine', dur = 0.4, gain = 0.16, at = 0, glide = null } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noiseBurst({ dur = 0.25, gain = 0.1, freq = 900, q = 0.8, at = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + at;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
  }

  startAmbient() {
    if (!this.ctx || this.ambientNodes.length) return;
    const ctx = this.ctx;
    // slow-breathing pad: two detuned triangles through a lowpass
    const padGain = ctx.createGain();
    padGain.gain.value = 0.035;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 640;
    padFilter.connect(padGain).connect(this.master);
    for (const [freq, detune] of [[196, -4], [246.94, 3], [293.66, -2]]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(padFilter);
      osc.start();
      this.ambientNodes.push(osc);
    }
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start();
    this.ambientNodes.push(lfo);
    // water hush: looped noise, heavily lowpassed, swelling slowly
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const hushFilter = ctx.createBiquadFilter();
    hushFilter.type = 'lowpass';
    hushFilter.frequency.value = 420;
    const hushGain = ctx.createGain();
    hushGain.gain.value = 0.05;
    src.connect(hushFilter).connect(hushGain).connect(this.master);
    src.start();
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.11;
    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.022;
    swell.connect(swellGain).connect(hushGain.gain);
    swell.start();
    this.ambientNodes.push(src, swell);
  }

  find(combo) {
    const step = Math.min(combo - 1, PENTA.length - 2);
    this.tone(PENTA[step], { type: 'sine', dur: 0.55, gain: 0.2 });
    this.tone(PENTA[step] * 2, { type: 'sine', dur: 0.4, gain: 0.07 });
    this.tone(PENTA[step + 1], { type: 'triangle', dur: 0.5, gain: 0.12, at: 0.07 });
    this.noiseBurst({ dur: 0.18, gain: 0.05, freq: 5200, q: 1.4 });
  }

  wrong() {
    this.tone(138, { type: 'sine', dur: 0.32, gain: 0.22, glide: 92 });
    this.noiseBurst({ dur: 0.16, gain: 0.07, freq: 320, q: 0.7 });
  }

  hint() {
    for (let i = 0; i < 4; i++) {
      this.tone(PENTA[3 + i], { type: 'sine', dur: 0.5, gain: 0.08, at: i * 0.09 });
    }
    this.noiseBurst({ dur: 0.5, gain: 0.035, freq: 6800, q: 2 });
  }

  tick() {
    this.tone(1180, { type: 'square', dur: 0.045, gain: 0.045 });
  }

  click() {
    this.tone(740, { type: 'triangle', dur: 0.09, gain: 0.08 });
  }

  fanfare() {
    [0, 2, 4, 5, 7].forEach((step, i) => {
      this.tone(PENTA[step], { type: 'triangle', dur: 0.8, gain: 0.16, at: i * 0.13 });
      this.tone(PENTA[step] / 2, { type: 'sine', dur: 0.9, gain: 0.1, at: i * 0.13 });
    });
    this.noiseBurst({ dur: 0.7, gain: 0.04, freq: 6000, q: 1.2, at: 0.4 });
  }

  fail() {
    [4, 2, 0].forEach((step, i) => {
      this.tone(PENTA[step] / 1.5, { type: 'triangle', dur: 0.6, gain: 0.13, at: i * 0.18 });
    });
  }
}

// Synthesized sound effects: no audio files, just oscillators.
// The context is created lazily on the first user gesture.

export class SoundKit {
  constructor() {
    this.enabled = true;
    this.context = null;
  }

  ensureContext() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === "suspended") this.context.resume();
    return this.context;
  }

  tone(freq, { delay = 0, length = 0.16, type = "sine", gain = 0.16, slideTo = null } = {}) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }

  // A bright two-note chime; quick successive finds climb the scale.
  found(combo = 0) {
    const steps = [0, 2, 4, 7, 9, 12, 14, 16];
    const lift = Math.pow(2, steps[Math.min(combo, steps.length - 1)] / 12);
    this.tone(659.25 * lift, { length: 0.14, type: "triangle", gain: 0.18 });
    this.tone(987.77 * lift, { delay: 0.07, length: 0.22, type: "triangle", gain: 0.16 });
  }

  wrong() {
    this.tone(196, { length: 0.2, type: "sawtooth", gain: 0.07, slideTo: 147 });
  }

  hint() {
    this.tone(1174.66, { length: 0.3, type: "sine", gain: 0.1 });
    this.tone(1567.98, { delay: 0.1, length: 0.36, type: "sine", gain: 0.09 });
  }

  tick() {
    this.tone(1046.5, { length: 0.06, type: "square", gain: 0.045 });
  }

  click() {
    this.tone(523.25, { length: 0.07, type: "triangle", gain: 0.08 });
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.tone(freq, { delay: i * 0.11, length: 0.34, type: "triangle", gain: 0.16 });
    });
  }

  lose() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((freq, i) => {
      this.tone(freq, { delay: i * 0.16, length: 0.3, type: "triangle", gain: 0.13 });
    });
  }
}

// Zero-dependency 0 KB Web Audio Synthesizer
class SoundFX {
  private ctx: AudioContext | null = null;
  enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType = "triangle",
    gainVal = 0.08,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  click() {
    this.tone(540, 260, 0.045, "square", 0.045);
  }

  cardOpen() {
    this.tone(523.25, 523.25, 0.08, "triangle", 0.07, 0);
    this.tone(659.25, 659.25, 0.09, "triangle", 0.07, 0.05);
    this.tone(783.99, 783.99, 0.14, "triangle", 0.07, 0.1);
  }

  achievement() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, n, 0.16, "triangle", 0.09, i * 0.085));
  }

  fireworkLaunch() {
    this.tone(240, 820, 0.28, "sine", 0.055);
  }

  fireworkBurst() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    const g = ctx.createGain();
    g.gain.value = 0.12;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
    this.tone(1180, 620, 0.09, "triangle", 0.04, 0.02);
  }

  splash() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 650;
    const g = ctx.createGain();
    g.gain.value = 0.09;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  step(surface: "grass" | "sand" | "wood" | "stone") {
    const freq = surface === "wood" ? 190 : surface === "stone" ? 320 : surface === "sand" ? 140 : 230;
    this.tone(
      freq * (0.9 + Math.random() * 0.2),
      freq * 0.55,
      0.045,
      surface === "wood" ? "triangle" : "sine",
      0.025
    );
  }

  relicHum(proximity01: number) {
    if (proximity01 <= 0.02) return;
    const gain = 0.006 + proximity01 * 0.028;
    const baseF = 528 + proximity01 * 264;
    this.tone(baseF, baseF * 1.03, 0.36, "sine", gain, 0);
    this.tone(baseF * 1.5, baseF * 1.52, 0.28, "sine", gain * 0.55, 0.05);
  }

  ambientPulse(zone: "ocean" | "waterfall" | "forest" | "portal", isNight: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    if (zone === "forest") {
      if (isNight) {
        this.tone(3200, 3400, 0.04, "sine", 0.011, 0);
        this.tone(3200, 3400, 0.04, "sine", 0.011, 0.07);
      } else {
        const f = 1400 + Math.random() * 700;
        this.tone(f, f * 1.28, 0.07, "sine", 0.014, 0);
        this.tone(f * 1.15, f * 0.92, 0.08, "sine", 0.012, 0.09);
      }
      return;
    }
    if (zone === "portal") {
      this.tone(110, 98, 0.35, "sine", 0.022);
      return;
    }
    const dur = zone === "waterfall" ? 0.32 : 0.55;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = zone === "waterfall" ? 1100 : 380;
    const g = ctx.createGain();
    g.gain.value = zone === "waterfall" ? 0.024 : 0.016;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  }
}

export const sfx = new SoundFX();

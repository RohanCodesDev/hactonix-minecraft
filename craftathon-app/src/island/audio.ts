// Zero-dependency 0 KB Spatial Web Audio Synthesizer

export type SurfaceKind = "grass" | "sand" | "wood" | "stone";

export interface AmbienceFrame {
  active: boolean;
  underwater: boolean;
  waterfallGain: number;
  waterfallPan: number;
  oceanGain: number;
  rainGain: number;
  portalGain: number;
  portalPan: number;
  beeGain: number;
  beePan: number;
}

class SoundFX {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private loopsReady = false;
  private waterfallGain: GainNode | null = null;
  private waterfallPan: StereoPannerNode | null = null;
  private oceanGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private portalGain: GainNode | null = null;
  private portalPan: StereoPannerNode | null = null;
  private beeGain: GainNode | null = null;
  private beePan: StereoPannerNode | null = null;

  private _enabled = true;
  private _musicEnabled = true;
  private _volume = 0.85;

  get enabled(): boolean {
    return this._enabled;
  }

  set enabled(val: boolean) {
    this._enabled = val;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(val ? this._volume : 0.0001, now, 0.06);
    }
    if (!val) this.stopAmbience();
  }

  get musicEnabled(): boolean {
    return this._musicEnabled;
  }

  set musicEnabled(val: boolean) {
    this._musicEnabled = val;
  }

  get volume(): number {
    return this._volume;
  }

  set volume(val: number) {
    this._volume = Math.max(0, Math.min(1, val));
    if (this.ctx && this.masterGain && this._enabled) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this._volume), now, 0.05);
    }
  }

  unlock() {
    this.getCtx();
  }

  private getCtx(allowCreate = true): AudioContext | null {
    if (!this._enabled || typeof window === "undefined") return null;
    if (!this.ctx && allowCreate) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.masterFilter = this.ctx.createBiquadFilter();
        this.masterFilter.type = "lowpass";
        this.masterFilter.frequency.value = 16000;
        this.masterFilter.Q.value = 0.7;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this._enabled ? this._volume : 0.0001;

        this.masterFilter.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && this.ctx.state === "running" && !this.loopsReady) {
      this.initLoops(this.ctx);
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuf) return this.noiseBuf;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Soft pink-ish filtered noise for natural water/wind/rain loops
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.22));
    }
    this.noiseBuf = buf;
    return buf;
  }

  private createPanDest(ctx: AudioContext, pan: number): AudioNode {
    const dest = this.masterFilter || ctx.destination;
    if (Math.abs(pan) > 0.02 && typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
      p.connect(dest);
      return p;
    }
    return dest;
  }

  private initLoops(ctx: AudioContext) {
    if (this.loopsReady || !this.masterFilter) return;
    this.loopsReady = true;
    const buf = this.getNoiseBuffer(ctx);
    const dest = this.masterFilter;
    const hasPan = typeof ctx.createStereoPanner === "function";

    // 1. Waterfall cascade loop (bandpass rush + gentle spatial pan)
    const wfSrc = ctx.createBufferSource();
    wfSrc.buffer = buf;
    wfSrc.loop = true;
    const wfFilter = ctx.createBiquadFilter();
    wfFilter.type = "bandpass";
    wfFilter.frequency.value = 920;
    wfFilter.Q.value = 0.55;
    this.waterfallGain = ctx.createGain();
    this.waterfallGain.gain.value = 0;
    wfSrc.connect(wfFilter);
    wfFilter.connect(this.waterfallGain);
    if (hasPan) {
      this.waterfallPan = ctx.createStereoPanner();
      this.waterfallGain.connect(this.waterfallPan);
      this.waterfallPan.connect(dest);
    } else {
      this.waterfallGain.connect(dest);
    }
    wfSrc.start();

    // 2. Ocean surf loop with slow wave-swell LFO
    const ocSrc = ctx.createBufferSource();
    ocSrc.buffer = buf;
    ocSrc.loop = true;
    const ocFilter = ctx.createBiquadFilter();
    ocFilter.type = "lowpass";
    ocFilter.frequency.value = 360;
    const waveLfo = ctx.createOscillator();
    waveLfo.type = "sine";
    waveLfo.frequency.value = 0.16;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 150;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(ocFilter.frequency);
    this.oceanGain = ctx.createGain();
    this.oceanGain.gain.value = 0;
    ocSrc.connect(ocFilter);
    ocFilter.connect(this.oceanGain);
    this.oceanGain.connect(dest);
    ocSrc.start();
    waveLfo.start();

    // 3. Rain hiss loop
    const rnSrc = ctx.createBufferSource();
    rnSrc.buffer = buf;
    rnSrc.loop = true;
    const rnFilter = ctx.createBiquadFilter();
    rnFilter.type = "bandpass";
    rnFilter.frequency.value = 2500;
    rnFilter.Q.value = 0.45;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;
    rnSrc.connect(rnFilter);
    rnFilter.connect(this.rainGain);
    this.rainGain.connect(dest);
    rnSrc.start();

    // 4. Nether Portal swirling drone loop
    const pOsc1 = ctx.createOscillator();
    const pOsc2 = ctx.createOscillator();
    pOsc1.type = "sawtooth";
    pOsc2.type = "triangle";
    pOsc1.frequency.value = 78;
    pOsc2.frequency.value = 80.6;
    const pFilter = ctx.createBiquadFilter();
    pFilter.type = "lowpass";
    pFilter.frequency.value = 260;
    this.portalGain = ctx.createGain();
    this.portalGain.gain.value = 0;
    pOsc1.connect(pFilter);
    pOsc2.connect(pFilter);
    pFilter.connect(this.portalGain);
    if (hasPan) {
      this.portalPan = ctx.createStereoPanner();
      this.portalGain.connect(this.portalPan);
      this.portalPan.connect(dest);
    } else {
      this.portalGain.connect(dest);
    }
    pOsc1.start();
    pOsc2.start();

    // 5. Soft Daytime Bee Buzz loop
    const beeOsc = ctx.createOscillator();
    beeOsc.type = "sawtooth";
    beeOsc.frequency.value = 185;
    const beeFilter = ctx.createBiquadFilter();
    beeFilter.type = "bandpass";
    beeFilter.frequency.value = 340;
    beeFilter.Q.value = 1.6;
    this.beeGain = ctx.createGain();
    this.beeGain.gain.value = 0;
    beeOsc.connect(beeFilter);
    beeFilter.connect(this.beeGain);
    if (hasPan) {
      this.beePan = ctx.createStereoPanner();
      this.beeGain.connect(this.beePan);
      this.beePan.connect(dest);
    } else {
      this.beeGain.connect(dest);
    }
    beeOsc.start();
  }

  updateAmbience(f: AmbienceFrame) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running" || !this.loopsReady) return;
    const now = ctx.currentTime;
    const on = this._enabled && f.active ? 1 : 0;

    if (this.masterFilter) {
      this.masterFilter.frequency.setTargetAtTime(f.underwater ? 420 : 16000, now, 0.14);
    }
    if (this.waterfallGain) {
      this.waterfallGain.gain.setTargetAtTime(on * f.waterfallGain * 0.16, now, 0.18);
    }
    if (this.waterfallPan) {
      this.waterfallPan.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, f.waterfallPan)), now, 0.12);
    }
    if (this.oceanGain) {
      this.oceanGain.gain.setTargetAtTime(on * f.oceanGain * 0.10, now, 0.25);
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(on * f.rainGain * 0.085, now, 0.25);
    }
    if (this.portalGain) {
      this.portalGain.gain.setTargetAtTime(on * f.portalGain * 0.055, now, 0.18);
    }
    if (this.portalPan) {
      this.portalPan.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, f.portalPan)), now, 0.12);
    }
    if (this.beeGain) {
      this.beeGain.gain.setTargetAtTime(on * f.beeGain * 0.025, now, 0.16);
    }
    if (this.beePan) {
      this.beePan.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, f.beePan)), now, 0.12);
    }
  }

  stopAmbience() {
    const ctx = this.ctx;
    if (!ctx || !this.loopsReady) return;
    const now = ctx.currentTime;
    for (const g of [this.waterfallGain, this.oceanGain, this.rainGain, this.portalGain, this.beeGain]) {
      if (g) g.gain.setTargetAtTime(0, now, 0.12);
    }
    if (this.masterFilter) this.masterFilter.frequency.setTargetAtTime(16000, now, 0.12);
  }

  private tone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType = "triangle",
    gainVal = 0.08,
    delay = 0,
    pan = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    g.gain.setValueAtTime(Math.max(0.0001, gainVal), now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.createPanDest(ctx, pan));
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private noiseBurst(dur: number, filterType: BiquadFilterType, freq: number, gainVal: number, q = 1.0, pan = 0, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== "running") return;
    const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.34));
    }
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, now);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.createPanDest(ctx, pan));
    src.start(now);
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

  blockPlace() {
    this.tone(240, 140, 0.06, "triangle", 0.075, 0);
    this.tone(660, 880, 0.09, "sine", 0.045, 0.02);
  }

  fireworkLaunch() {
    this.tone(240, 820, 0.28, "sine", 0.055);
  }

  fireworkBurst() {
    this.noiseBurst(0.18, "bandpass", 950, 0.12, 1.0);
    this.tone(1180, 620, 0.09, "triangle", 0.04, 0.02);
  }

  splash() {
    this.noiseBurst(0.14, "lowpass", 680, 0.10, 0.8);
  }

  step(surface: SurfaceKind) {
    const freq = surface === "wood" ? 190 : surface === "stone" ? 320 : surface === "sand" ? 140 : 230;
    this.tone(
      freq * (0.9 + Math.random() * 0.2),
      freq * 0.55,
      0.045,
      surface === "wood" ? "triangle" : "sine",
      0.028
    );
  }

  land(surface: SurfaceKind, intensity = 0.6) {
    const base = surface === "stone" ? 140 : surface === "wood" ? 115 : 92;
    this.tone(base, 48, 0.09, "triangle", 0.05 * intensity);
    this.noiseBurst(0.06, "lowpass", surface === "sand" ? 420 : 750, 0.035 * intensity);
  }

  relicHum(proximity01: number) {
    if (proximity01 <= 0.02) return;
    const gain = 0.006 + proximity01 * 0.028;
    const baseF = 528 + proximity01 * 264;
    this.tone(baseF, baseF * 1.03, 0.36, "sine", gain, 0);
    this.tone(baseF * 1.5, baseF * 1.52, 0.28, "sine", gain * 0.55, 0.05);
  }

  // Living World Wildlife & Environment One-Shots
  sheepBleat(pan = 0, vol = 1) {
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const base = 205 + Math.random() * 35;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.88, now + 0.36);

    const vib = ctx.createOscillator();
    vib.frequency.value = 13;
    const vibGain = ctx.createGain();
    vibGain.gain.value = 14;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 680;
    filter.Q.value = 2.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032 * vol, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.createPanDest(ctx, pan));
    osc.start(now);
    vib.start(now);
    osc.stop(now + 0.4);
    vib.stop(now + 0.4);
  }

  pigOink(pan = 0, vol = 1) {
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== "running") return;
    for (let i = 0; i < 2; i++) {
      const now = ctx.currentTime + i * 0.13;
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      const startF = (145 + Math.random() * 25) * (i === 1 ? 1.08 : 1.0);
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(84, now + 0.09);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 430;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.030 * vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.10);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.createPanDest(ctx, pan));
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  seagull(pan = 0, vol = 1) {
    const f0 = 1150 + Math.random() * 180;
    this.tone(f0, f0 * 1.42, 0.16, "triangle", 0.018 * vol, 0, pan);
    this.tone(f0 * 1.42, f0 * 0.78, 0.22, "triangle", 0.016 * vol, 0.15, pan);
    this.tone(f0 * 1.15, f0 * 0.85, 0.12, "sine", 0.012 * vol, 0.42, pan);
  }

  birdChirp(pan = 0, vol = 1) {
    const f = 1550 + Math.random() * 750;
    this.tone(f, f * 1.32, 0.065, "sine", 0.016 * vol, 0, pan);
    this.tone(f * 1.18, f * 0.90, 0.075, "sine", 0.014 * vol, 0.09, pan);
    if (Math.random() < 0.55) {
      this.tone(f * 1.25, f * 1.50, 0.06, "sine", 0.012 * vol, 0.19, pan);
    }
  }

  cricket(pan = 0, vol = 1) {
    for (let i = 0; i < 4; i++) {
      this.tone(3950, 4150, 0.025, "sine", 0.008 * vol, i * 0.045, pan);
    }
  }

  owlHoot(pan = 0, vol = 1) {
    this.tone(415, 385, 0.22, "sine", 0.020 * vol, 0, pan);
    this.tone(395, 345, 0.46, "sine", 0.018 * vol, 0.34, pan);
  }

  campfireCrackle(pan = 0, vol = 1) {
    this.noiseBurst(0.032, "highpass", 2800 + Math.random() * 1200, 0.030 * vol, 1.4, pan, 0);
    if (Math.random() < 0.7) {
      this.noiseBurst(0.028, "highpass", 3400, 0.022 * vol, 1.2, pan, 0.07 + Math.random() * 0.08);
    }
    this.tone(125, 72, 0.045, "triangle", 0.012 * vol, 0.02, pan);
  }

  crystalChime(pan = 0, vol = 1) {
    const notes = [1046.5, 1318.5, 1567.98, 2093.0];
    const f = notes[Math.floor(Math.random() * notes.length)];
    this.tone(f, f * 1.005, 0.38, "sine", 0.015 * vol, 0, pan);
    this.tone(f * 1.5, f * 1.505, 0.28, "sine", 0.008 * vol, 0.04, pan);
  }

  thunder(vol = 1) {
    this.noiseBurst(1.45, "lowpass", 155, 0.13 * vol, 0.6);
    this.tone(62, 34, 0.9, "triangle", 0.045 * vol, 0.05);
  }

  bubble(vol = 1) {
    const f = 260 + Math.random() * 140;
    this.tone(f, f * 2.4, 0.085, "sine", 0.028 * vol);
  }

  // Chill Minecraft-inspired sparse pentatonic piano chord / melody note
  ambientNote() {
    if (!this._enabled || !this._musicEnabled) return;
    const ctx = this.getCtx(false);
    if (!ctx || ctx.state !== "running") return;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const playVoice = (freq: number, delay: number, peakGain: number) => {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      osc.type = "sine";
      harm.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 2, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(peakGain * 0.22, now + 0.05);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

      const dest = this.createPanDest(ctx, (Math.random() - 0.5) * 0.35);
      osc.connect(g);
      harm.connect(hg);
      g.connect(dest);
      hg.connect(dest);
      osc.start(now);
      harm.start(now);
      osc.stop(now + 2.7);
      harm.stop(now + 1.2);
    };

    const idx = Math.floor(Math.random() * scale.length);
    playVoice(scale[idx], 0, 0.030);
    if (Math.random() < 0.65) {
      const idx2 = (idx + (Math.random() < 0.5 ? 2 : 3)) % scale.length;
      playVoice(scale[idx2], 0.42 + Math.random() * 0.35, 0.022);
    }
  }
}

export const sfx = new SoundFX();

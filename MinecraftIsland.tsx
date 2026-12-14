"use client";

import React, { useEffect, useRef, useState } from "react";

export type SiteMode = "hero" | "world";
export type TimeMode = "day" | "sunset" | "night" | "cycle";
export type CamPresetKey = "overview" | "sign" | "cove" | "cave" | "tower" | "portal" | "farm" | "camp";
export type LandmarkId = "tracks" | "schedule" | "prizes" | "rules" | "sponsors";

export interface LandmarkDef {
  id: LandmarkId;
  label: string;
  badge: string;
  icon: string;
  accent: string;
  preset: CamPresetKey;
  pos: [number, number, number];
  title: string;
  subtitle: string;
  items: { heading: string; detail: string }[];
}

const LANDMARKS: LandmarkDef[] = [
  {
    id: "tracks",
    label: "Tracks",
    badge: "PORTAL ISLE • TRACKS",
    icon: "🟣",
    accent: "#c06cff",
    preset: "portal",
    pos: [45.5, 16.5, 82.5],
    title: "Problem Statements & Tracks",
    subtitle: "Four themed portals to build across — pick your arena or remix ideas.",
    items: [
      { heading: "AI & Autonomous Agents", detail: "Multi-agent workflows, smart copilots, and developer automation." },
      { heading: "Interactive Web & 3D", detail: "WebGL worlds, creative coding, and spatial web experiences." },
      { heading: "Developer Tools & Infra", detail: "CLIs, SDKs, testing harnesses, and workflow boosters." },
      { heading: "Open Innovation", detail: "Games, hardware hacks, or anything wildly creative." },
    ],
  },
  {
    id: "schedule",
    label: "Schedule",
    badge: "LIGHTHOUSE ISLE • TIMELINE",
    icon: "🗼",
    accent: "#ffde59",
    preset: "tower",
    pos: [44.0, 31.0, 57.0],
    title: "36-Hour Hackathon Timeline",
    subtitle: "From opening ceremony to live demos on Hacktonix Island.",
    items: [
      { heading: "Day 1 • 09:00 AM", detail: "Portal Opens, Opening Keynote & Team Mixer." },
      { heading: "Day 1 • 12:00 PM", detail: "Hacking Begins + 1-on-1 Mentor Office Hours." },
      { heading: "Day 2 • 02:00 PM", detail: "Midpoint Checkpoint & Island Mini-Game Break." },
      { heading: "Day 3 • 09:00 PM", detail: "Code Freeze, Judging & Live Demo Finale." },
    ],
  },
  {
    id: "prizes",
    label: "Prizes",
    badge: "CITADEL KEEP • REWARDS",
    icon: "🏆",
    accent: "#7ee372",
    preset: "camp",
    pos: [80.0, 16.5, 82.5],
    title: "Prizes & Swag Loot",
    subtitle: "$10,000+ in cash, pro dev gear, cloud credits, and limited-edition merch.",
    items: [
      { heading: "🥇 Grand Champion", detail: "$4,000 Cash + Mechanical Keyboards + Hacktonix Trophy." },
      { heading: "🥈 Runner-Up", detail: "$2,500 Cash + Pro Dev Gear & Cloud Credits." },
      { heading: "⚡ Best Track Winners", detail: "$750 per track + Exclusive Swag Crate." },
      { heading: "🎁 Every Finisher", detail: "Limited-Edition Tee, Stickers & Verified Builder Badge." },
    ],
  },
  {
    id: "rules",
    label: "Rules",
    badge: "MEADOW ISLE • RULES",
    icon: "🛠️",
    accent: "#ffa94d",
    preset: "farm",
    pos: [101.5, 16.5, 82.5],
    title: "Rules & Team Building",
    subtitle: "Fair play, fresh builds, and friendly collaboration for everyone.",
    items: [
      { heading: "Teams of 1–4 Builders", detail: "Solo hackers welcome — find teammates in Discord anytime." },
      { heading: "Fresh Code Only", detail: "All project code must be written during the 36-hour window." },
      { heading: "Open Repo & 2m Demo", detail: "Submit a public GitHub/GitLab link plus a short demo video." },
      { heading: "Respect the Realm", detail: "Follow the Code of Conduct; mentors are here to help you ship." },
    ],
  },
  {
    id: "sponsors",
    label: "Sponsors",
    badge: "MANGROVE ISLE • SPONSORS",
    icon: "💎",
    accent: "#5ce1e6",
    preset: "cave",
    pos: [112.0, 15.5, 95.0],
    title: "Sponsors & Mentors",
    subtitle: "Powered by cloud partners, developer platforms, and 20+ live mentors.",
    items: [
      { heading: "Diamond Tier", detail: "Cloud Compute Credits & AI API Keys for every registered team." },
      { heading: "Gold Tier", detail: "Hardware Lab Kits, Domains & Design Tooling." },
      { heading: "24/7 Mentor Cave", detail: "Engineers & Founders available for live architecture reviews." },
      { heading: "Partner With Us", detail: "Reach out at hello@hacktonix.dev to sponsor a track." },
    ],
  },
];

// Zero-dependency 0 KB Web Audio Synthesizer
class SoundFX {
  private ctx: AudioContext | null = null;
  enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private tone(freq: number, endFreq: number, dur: number, type: OscillatorType = "triangle", gainVal = 0.08, delay = 0) {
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
    const ctx = this.getCtx();
    if (!ctx) return;
    const freq = surface === "wood" ? 190 : surface === "stone" ? 320 : surface === "sand" ? 140 : 230;
    this.tone(freq * (0.9 + Math.random() * 0.2), freq * 0.55, 0.045, surface === "wood" ? "triangle" : "sine", 0.025);
  }

  ambientPulse(zone: "ocean" | "waterfall" | "forest" | "portal", isNight: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    if (zone === "forest") {
      if (isNight) {
        // Gentle night cricket trill
        this.tone(3200, 3400, 0.04, "sine", 0.009, 0);
        this.tone(3200, 3400, 0.04, "sine", 0.009, 0.07);
      } else {
        // Soft forest songbird chirp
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

const sfx = new SoundFX();

export interface RegistrationData {
  name: string;
  email: string;
  track: string;
  teamSize: string;
}

export interface MinecraftIslandProps {
  title?: string;
  badge?: string;
  subtitle?: string;
  targetDate?: string;
  prizeText?: string;
  onRegister?: (data: RegistrationData) => void;
}

interface EngineState {
  siteMode: SiteMode;
  timeMode: TimeMode;
  isRaining: boolean;
  autoOrbit: boolean;
  walkMode: boolean;
  gfxPref: "auto" | "high" | "fast";
  lookSens: number;
}

interface EngineActions {
  enterWorld: () => void;
  returnToHero: () => void;
  applyPreset: (name: CamPresetKey) => void;
  resetPlayerForWalk: () => void;
  setVirtualKey: (code: string, pressed: boolean) => void;
  launchFireworks: (count?: number) => void;
  startTour: () => void;
  placeGlowBlock: () => void;
}

const MC_ISLAND_CSS = "\n    @import url('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400..700&display=swap');\n    * { box-sizing: border-box; margin: 0; padding: 0; }\n    .mc-island-root {\n      width: 100%;\n      height: 100%;\n      overflow: hidden;\n      background: #131722;\n      font-family: \"Pixelify Sans\", \"Courier New\", Consolas, monospace;\n      color: #f3f4f6;\n      user-select: none;\n      -webkit-user-select: none;\n    }\n    canvas#gl {\n      display: block;\n      width: 100vw;\n      height: 100vh;\n      cursor: grab;\n    }\n    canvas#gl:active {\n      cursor: grabbing;\n    }\n\n    /* Minecraft-inspired crisp UI */\n    .hud-top {\n      position: fixed;\n      top: 14px;\n      left: 14px;\n      right: 14px;\n      display: flex;\n      justify-content: space-between;\n      align-items: flex-start;\n      pointer-events: none;\n      gap: 12px;\n      z-index: 10;\n    }\n    .mc-panel {\n      pointer-events: auto;\n      background: rgba(20, 20, 24, 0.78);\n      border: 2px solid #555a64;\n      box-shadow:\n        inset 0 0 0 2px rgba(255, 255, 255, 0.08),\n        0 6px 20px rgba(0, 0, 0, 0.45);\n      padding: 10px 14px;\n      backdrop-filter: blur(6px);\n    }\n    .title-badge h1 {\n      font-family: 'Courier New', Consolas, monospace;\n      font-size: 16px;\n      font-weight: 800;\n      letter-spacing: 2.2px;\n      color: #ffde59;\n      text-shadow: 2px 2px 0 #2b240b;\n      margin-bottom: 3px;\n    }\n    .title-badge p {\n      font-size: 11px;\n      color: #c7ccd6;\n      text-shadow: 1px 1px 0 #111;\n    }\n\n    .controls-cluster {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px;\n      align-items: center;\n      justify-content: flex-end;\n    }\n    .mc-btn {\n      background: #484d56;\n      color: #f3f4f6;\n      border: 2px solid #1e2024;\n      border-top-color: #7c8391;\n      border-left-color: #7c8391;\n      padding: 6px 10px;\n      font-family: inherit;\n      font-size: 12px;\n      font-weight: bold;\n      cursor: pointer;\n      text-shadow: 1px 1px 0 #181a1e;\n      transition: transform 0.06s ease, background 0.12s ease;\n    }\n    .mc-btn:hover {\n      background: #5b626e;\n    }\n    .mc-btn:active {\n      transform: translateY(1px);\n    }\n    .mc-btn.active {\n      background: #3d7a36;\n      border-top-color: #73c468;\n      border-left-color: #73c468;\n      color: #ffffff;\n    }\n\n    .hud-bottom {\n      position: fixed;\n      bottom: 14px;\n      left: 50%;\n      transform: translateX(-50%);\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 8px;\n      pointer-events: none;\n      z-index: 10;\n      width: max-content;\n      max-width: calc(100vw - 24px);\n    }\n    .hotbar {\n      pointer-events: auto;\n      display: flex;\n      gap: 4px;\n      padding: 5px;\n      background: rgba(18, 18, 22, 0.85);\n      border: 2px solid #595e68;\n      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);\n      flex-wrap: wrap;\n      justify-content: center;\n    }\n    .hotbar .sep {\n      width: 2px;\n      background: #3f434a;\n      margin: 2px 3px;\n    }\n    .help-strip {\n      background: rgba(15, 16, 20, 0.72);\n      border: 1px solid rgba(255, 255, 255, 0.14);\n      padding: 5px 12px;\n      font-size: 11px;\n      color: #d4d8e0;\n      text-shadow: 1px 1px 0 #000;\n      text-align: center;\n    }\n\n    /* Crosshair subtle center dot while dragging */\n    .error-banner {\n      position: fixed;\n      inset: 0;\n      display: none;\n      align-items: center;\n      justify-content: center;\n      background: #141820;\n      padding: 24px;\n      text-align: center;\n      z-index: 99;\n    }\n\n    /* Mode transitions: Hero Landing vs Interactive World */\n    .hud-top, .hud-bottom {\n      transition: opacity 0.45s ease, transform 0.45s ease;\n    }\n    .mc-island-root.mode-hero .hud-top {\n      opacity: 0;\n      transform: translateY(-14px);\n      pointer-events: none;\n    }\n    .mc-island-root.mode-hero .hud-top * {\n      pointer-events: none !important;\n    }\n    .mc-island-root.mode-hero .hud-bottom {\n      opacity: 0;\n      transform: translate(-50%, 16px);\n      pointer-events: none;\n    }\n    .mc-island-root.mode-hero .hud-bottom * {\n      pointer-events: none !important;\n    }\n\n    /* Hackathon Hero Overlay */\n    .hero-overlay {\n      position: fixed;\n      inset: 0;\n      z-index: 20;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 24px;\n      background: radial-gradient(circle at center, rgba(10, 14, 24, 0.22) 0%, rgba(10, 14, 24, 0.56) 100%);\n      transition: opacity 0.5s ease, visibility 0.5s ease;\n    }\n    .mc-island-root.mode-world .hero-overlay {\n      opacity: 0;\n      visibility: hidden;\n      pointer-events: none;\n    }\n    .hero-card {\n      max-width: 680px;\n      width: 100%;\n      text-align: center;\n      background: transparent;\n      border: none;\n      box-shadow: none;\n      padding: 24px 20px;\n    }\n    .hero-pill {\n      display: inline-block;\n      background: #2f5e2a;\n      border: 2px solid #162914;\n      border-top-color: #70c764;\n      border-left-color: #70c764;\n      color: #e9ffe5;\n      font-size: 11px;\n      font-weight: bold;\n      letter-spacing: 1.5px;\n      padding: 5px 12px;\n      margin-bottom: 14px;\n      text-transform: uppercase;\n      text-shadow: 1px 1px 0 #142612;\n    }\n    .hero-title {\n      font-size: clamp(28px, 5vw, 48px);\n      line-height: 1.08;\n      letter-spacing: 2px;\n      color: #ffde59;\n      text-shadow: 4px 4px 0 #2d2206, 0 0 24px rgba(255, 222, 89, 0.25);\n      margin-bottom: 10px;\n    }\n    .hero-sub {\n      font-size: 14px;\n      line-height: 1.55;\n      color: #f4f6fa;\n      max-width: 520px;\n      margin: 0 auto 24px;\n      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9), 1px 1px 0 #0b0d12;\n    }\n\n    /* Countdown Grid */\n    .countdown-label {\n      font-size: 11px;\n      letter-spacing: 1.8px;\n      color: #ffde59;\n      font-weight: bold;\n      margin-bottom: 10px;\n      text-transform: uppercase;\n      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9), 1px 1px 0 #0b0d12;\n    }\n    .countdown-grid {\n      display: grid;\n      grid-template-columns: repeat(4, minmax(64px, 108px));\n      gap: 10px;\n      justify-content: center;\n      margin-bottom: 26px;\n    }\n    .cd-box {\n      background: rgba(24, 28, 36, 0.86);\n      border: 3px solid #16181e;\n      border-top-color: #6b7385;\n      border-left-color: #6b7385;\n      box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.35), 0 8px 20px rgba(0, 0, 0, 0.45);\n      padding: 12px 6px 10px;\n    }\n    .cd-val {\n      font-size: clamp(24px, 3.8vw, 34px);\n      font-weight: bold;\n      color: #ffffff;\n      text-shadow: 2px 2px 0 #111318;\n      line-height: 1;\n      margin-bottom: 6px;\n    }\n    .cd-unit {\n      font-size: 10px;\n      letter-spacing: 1.4px;\n      color: #ffde59;\n      text-transform: uppercase;\n    }\n\n    /* Hero CTA Buttons */\n    .hero-actions {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 12px;\n      justify-content: center;\n      align-items: center;\n    }\n    .mc-cta {\n      font-family: inherit;\n      font-size: 15px;\n      font-weight: bold;\n      letter-spacing: 0.6px;\n      padding: 13px 26px;\n      cursor: pointer;\n      border: 3px solid #181a20;\n      text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.55);\n      transition: transform 0.08s ease, filter 0.15s ease;\n    }\n    .mc-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }\n    .mc-cta:active { transform: translateY(1px); }\n    .mc-cta-primary {\n      background: #3d8c34;\n      color: #ffffff;\n      border-top-color: #7ee372;\n      border-left-color: #7ee372;\n      box-shadow: 0 6px 18px rgba(61, 140, 52, 0.35);\n    }\n    .mc-cta-secondary {\n      background: #6c5234;\n      color: #fff6e5;\n      border-top-color: #a9865c;\n      border-left-color: #a9865c;\n      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);\n    }\n    .hero-meta {\n      margin-top: 18px;\n      font-size: 11px;\n      color: #aeb5c4;\n    }\n\n    /* Registration Modal */\n    .modal-backdrop {\n      position: fixed;\n      inset: 0;\n      z-index: 40;\n      display: none;\n      align-items: center;\n      justify-content: center;\n      padding: 20px;\n      background: rgba(8, 10, 16, 0.78);\n      backdrop-filter: blur(6px);\n    }\n    .modal-backdrop.open { display: flex; }\n    .modal-card {\n      width: 100%;\n      max-width: 440px;\n      background: #232730;\n      border: 3px solid #636875;\n      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);\n      padding: 22px;\n    }\n    .modal-head {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      margin-bottom: 14px;\n    }\n    .modal-head h2 {\n      font-size: 18px;\n      color: #ffde59;\n      text-shadow: 2px 2px 0 #1f1906;\n    }\n    .form-row {\n      margin-bottom: 12px;\n      text-align: left;\n    }\n    .form-row label {\n      display: block;\n      font-size: 11px;\n      color: #c5cbd8;\n      margin-bottom: 5px;\n      text-transform: uppercase;\n      letter-spacing: 0.8px;\n    }\n    .form-row input, .form-row select {\n      width: 100%;\n      padding: 9px 10px;\n      background: #14171d;\n      color: #ffffff;\n      border: 2px solid #4c5260;\n      font-family: inherit;\n      font-size: 13px;\n      outline: none;\n    }\n    .form-row input:focus, .form-row select:focus {\n      border-color: #7ee372;\n    }\n    .reg-success {\n      display: none;\n      text-align: center;\n      padding: 14px 8px 6px;\n    }\n    .reg-success h3 {\n      color: #7ee372;\n      font-size: 16px;\n      margin-bottom: 8px;\n    }\n    .reg-success p {\n      font-size: 13px;\n      color: #d6dbe6;\n      line-height: 1.5;\n      margin-bottom: 16px;\n    }\n\n    /* Touch D-Pad for Mobile Walk Mode */\n    .touch-dpad {\n      position: fixed;\n      bottom: 132px;\n      left: 14px;\n      right: 14px;\n      display: flex;\n      justify-content: space-between;\n      align-items: flex-end;\n      pointer-events: none;\n      z-index: 15;\n    }\n    .dpad-grid {\n      pointer-events: auto;\n      display: grid;\n      grid-template-columns: repeat(3, 44px);\n      grid-template-rows: repeat(2, 44px);\n      gap: 4px;\n    }\n    .dpad-btn {\n      pointer-events: auto;\n      background: rgba(24, 28, 36, 0.78);\n      color: #fff;\n      border: 2px solid #6b7385;\n      font-family: inherit;\n      font-size: 16px;\n      font-weight: bold;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      touch-action: none;\n      user-select: none;\n    }\n    .dpad-btn:active { background: #3d7a36; }\n    .jump-btn {\n      padding: 12px 18px;\n      font-size: 13px;\n      letter-spacing: 0.5px;\n    }\n\n    /* Mobile Responsiveness */\n    @media (max-width: 720px) {\n      .mc-panel { backdrop-filter: none; background: rgba(18, 20, 26, 0.88); padding: 7px 10px; }\n      .hud-top { top: 8px; left: 8px; right: 8px; flex-direction: column; align-items: stretch; gap: 6px; }\n      .title-badge h1 { font-size: 13px; }\n      .title-badge p { display: none; }\n      .controls-cluster { justify-content: flex-start; gap: 4px; }\n      .mc-btn { padding: 5px 7px; font-size: 11px; }\n      .hud-bottom { bottom: 8px; max-width: calc(100vw - 16px); }\n      .hotbar { flex-wrap: nowrap; overflow-x: auto; max-width: calc(100vw - 16px); justify-content: flex-start; }\n      .hotbar .mc-btn { white-space: nowrap; flex-shrink: 0; }\n      .help-strip { font-size: 10px; padding: 4px 8px; }\n      .hero-card { padding: 14px 10px; }\n      .hero-sub { font-size: 12px; margin-bottom: 16px; }\n      .countdown-grid { grid-template-columns: repeat(4, minmax(54px, 76px)); gap: 6px; margin-bottom: 18px; }\n      .cd-box { padding: 9px 4px 7px; }\n      .mc-cta { padding: 11px 18px; font-size: 13px; }\n      .modal-card { padding: 16px; }\n    }\n\n    /* Floating 3D Landmark Nametags */\n    .landmark-tags-layer {\n      position: fixed;\n      inset: 0;\n      pointer-events: none;\n      z-index: 8;\n      overflow: hidden;\n      transition: opacity 0.35s ease;\n    }\n    .mc-island-root.mode-hero .landmark-tags-layer {\n      opacity: 0;\n      visibility: hidden;\n    }\n    .landmark-tag {\n      position: absolute;\n      top: 0;\n      left: 0;\n      pointer-events: auto;\n      display: flex;\n      align-items: center;\n      gap: 6px;\n      padding: 5px 10px;\n      background: rgba(16, 19, 26, 0.86);\n      border: 2px solid #596070;\n      border-top-color: #8c95a8;\n      border-left-color: #8c95a8;\n      color: #ffffff;\n      font-family: inherit;\n      font-size: 11px;\n      font-weight: bold;\n      cursor: pointer;\n      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);\n      text-shadow: 1px 1px 0 #000;\n      white-space: nowrap;\n      will-change: transform, opacity;\n      transition: border-color 0.15s ease, background 0.15s ease;\n    }\n    .landmark-tag:hover, .landmark-tag.active {\n      background: rgba(34, 62, 32, 0.94);\n      border-color: #7ee372;\n    }\n    .landmark-dot {\n      width: 7px;\n      height: 7px;\n      border-radius: 50%;\n      animation: mcPulse 1.6s infinite ease-in-out;\n    }\n    @keyframes mcPulse {\n      0%, 100% { transform: scale(1); opacity: 1; }\n      50% { transform: scale(1.35); opacity: 0.65; }\n    }\n\n    /* Gorgeous Landmark Info Card Modal */\n    .info-card {\n      width: 100%;\n      max-width: 560px;\n      background: #1f232c;\n      border: 3px solid #686f80;\n      border-top-color: #9ba3b8;\n      border-left-color: #9ba3b8;\n      box-shadow: inset 0 0 0 2px rgba(0,0,0,0.35), 0 24px 60px rgba(0,0,0,0.8);\n      padding: 22px;\n    }\n    .info-badge {\n      display: inline-block;\n      font-size: 10px;\n      font-weight: bold;\n      letter-spacing: 1.4px;\n      padding: 3px 8px;\n      background: rgba(0, 0, 0, 0.4);\n      border: 1px solid rgba(255, 255, 255, 0.2);\n      margin-bottom: 8px;\n    }\n    .info-sub {\n      font-size: 12px;\n      color: #c5cbd8;\n      line-height: 1.5;\n      margin-bottom: 16px;\n    }\n    .info-grid {\n      display: grid;\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n      gap: 10px;\n      margin-bottom: 18px;\n    }\n    .info-item {\n      background: #151820;\n      border: 2px solid #353b48;\n      padding: 10px 12px;\n      text-align: left;\n    }\n    .info-item h4 {\n      font-size: 12px;\n      color: #ffde59;\n      margin-bottom: 4px;\n    }\n    .info-item p {\n      font-size: 11px;\n      color: #d0d6e2;\n      line-height: 1.45;\n    }\n    .info-footer {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      gap: 8px;\n      flex-wrap: wrap;\n    }\n    @media (max-width: 580px) {\n      .info-grid { grid-template-columns: 1fr; }\n    }\n\n    /* Walk-Mode Proximity Auto-Prompt Toast */\n    .proximity-toast {\n      position: fixed;\n      bottom: 132px;\n      left: 50%;\n      transform: translateX(-50%);\n      z-index: 16;\n      display: flex;\n      align-items: center;\n      gap: 9px;\n      padding: 8px 14px;\n      background: rgba(16, 20, 26, 0.92);\n      border: 2px solid #596070;\n      border-top-color: #ffde59;\n      border-left-color: #ffde59;\n      color: #ffffff;\n      font-family: inherit;\n      font-size: 12px;\n      font-weight: bold;\n      cursor: pointer;\n      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);\n      text-shadow: 1px 1px 0 #000;\n      white-space: nowrap;\n      animation: mcToastPop 0.18s ease-out;\n    }\n    .proximity-toast:hover { background: rgba(34, 62, 32, 0.95); border-color: #7ee372; }\n    .keycap {\n      display: inline-block;\n      padding: 2px 6px;\n      background: #2f3542;\n      border: 2px solid #16181e;\n      border-top-color: #8c95a8;\n      border-left-color: #8c95a8;\n      color: #ffde59;\n      font-size: 11px;\n    }\n    @keyframes mcToastPop {\n      from { opacity: 0; transform: translate(-50%, 8px); }\n      to   { opacity: 1; transform: translate(-50%, 0); }\n    }\n\n    /* Collapsible Right-Side Settings Drawer */\n    .settings-drawer {\n      position: fixed;\n      top: 72px;\n      right: 14px;\n      width: 248px;\n      max-width: calc(100vw - 28px);\n      background: rgba(18, 20, 26, 0.92);\n      border: 2px solid #555a64;\n      border-top-color: #8c95a8;\n      border-left-color: #8c95a8;\n      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65);\n      padding: 14px;\n      z-index: 25;\n      transform: translateX(calc(100% + 28px));\n      opacity: 0;\n      pointer-events: none;\n      transition: transform 0.22s ease, opacity 0.22s ease;\n    }\n    .settings-drawer.open {\n      transform: translateX(0);\n      opacity: 1;\n      pointer-events: auto;\n    }\n    .mc-island-root.mode-hero .settings-drawer {\n      opacity: 0;\n      pointer-events: none;\n      transform: translateX(calc(100% + 28px));\n    }\n    .settings-head {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      margin-bottom: 12px;\n      padding-bottom: 8px;\n      border-bottom: 1px solid #353a46;\n    }\n    .settings-head span {\n      font-size: 13px;\n      font-weight: bold;\n      color: #ffde59;\n      letter-spacing: 0.6px;\n    }\n    .settings-group {\n      margin-bottom: 12px;\n    }\n    .settings-group:last-child {\n      margin-bottom: 0;\n    }\n    .settings-label {\n      font-size: 10px;\n      text-transform: uppercase;\n      letter-spacing: 1.2px;\n      color: #9ca4b4;\n      margin-bottom: 6px;\n    }\n    .settings-grid-2 {\n      display: grid;\n      grid-template-columns: repeat(2, 1fr);\n      gap: 6px;\n    }\n    .settings-stack {\n      display: flex;\n      flex-direction: column;\n      gap: 6px;\n    }\n    .walk-crosshair {\n      position: fixed;\n      top: 50%;\n      left: 50%;\n      width: 18px;\n      height: 18px;\n      transform: translate(-50%, -50%);\n      pointer-events: none;\n      z-index: 14;\n    }\n    .walk-crosshair::before, .walk-crosshair::after {\n      content: '';\n      position: absolute;\n      background: rgba(255, 255, 255, 0.88);\n      box-shadow: 0 0 2px rgba(0, 0, 0, 0.85);\n    }\n    .walk-crosshair::before { left: 8px; top: 2px; width: 2px; height: 14px; }\n    .walk-crosshair::after { top: 8px; left: 2px; height: 2px; width: 14px; }\n    .pass-chip {\n      margin-top: 6px;\n      display: inline-flex;\n      align-items: center;\n      gap: 6px;\n      padding: 4px 10px;\n      background: rgba(34, 62, 32, 0.88);\n      border: 2px solid #7ee372;\n      color: #e9ffe5;\n      font-size: 11px;\n      font-weight: bold;\n      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);\n    }\n    .settings-range {\n      width: 100%;\n      accent-color: #7ee372;\n      cursor: pointer;\n    }\n  ";

// =========================================================================
// 1..4. PROCEDURAL PRNG, TEXTURE ATLAS, WORLD DATA & VOXEL MESHER
// =========================================================================
function mulberry32(seed: number) {
      let a = seed >>> 0;
      return function () {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function hash2(ix: number, iz: number, seed = 1337) {
      let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
      h = (h ^ (h >>> 13)) | 0;
      h = Math.imul(h, 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }

    function smooth(t: number) {
      return t * t * (3 - 2 * t);
    }

    function noise2(x: number, z: number, seed = 1337) {
      const ix = Math.floor(x);
      const iz = Math.floor(z);
      const fx = smooth(x - ix);
      const fz = smooth(z - iz);
      const a = hash2(ix, iz, seed);
      const b = hash2(ix + 1, iz, seed);
      const c = hash2(ix, iz + 1, seed);
      const d = hash2(ix + 1, iz + 1, seed);
      const u = a + (b - a) * fx;
      const v = c + (d - c) * fx;
      return u + (v - u) * fz;
    }

    function fbm2(x: number, z: number, octaves = 4, seed = 1337) {
      let val = 0;
      let amp = 0.5;
      let freq = 1;
      let norm = 0;
      for (let i = 0; i < octaves; i++) {
        val += amp * noise2(x * freq, z * freq, seed + i * 97);
        norm += amp;
        amp *= 0.5;
        freq *= 2.02;
      }
      return val / norm;
    }

    // =========================================================================
    // 2. PROCEDURAL 16x16 MINECRAFT TEXTURE ATLAS (256x256, 16x16 tiles)
    // =========================================================================
    const TILE = {
      GRASS_TOP: 0,
      GRASS_SIDE: 1,
      DIRT: 2,
      SAND: 3,
      STONE: 4,
      COBBLESTONE: 5,
      OAK_LOG_SIDE: 6,
      OAK_LOG_TOP: 7,
      OAK_LEAVES: 8,
      BIRCH_LOG_SIDE: 9,
      BIRCH_LEAVES: 10,
      OAK_PLANKS: 11,
      WATER: 12,
      GRAVEL: 13,
      CLAY: 14,
      SANDSTONE: 15,

      COAL_ORE: 16,
      IRON_ORE: 17,
      GOLD_ORE: 18,
      DIAMOND_ORE: 19,
      CRAFTING_TOP: 20,
      CRAFTING_SIDE: 21,
      FURNACE_FRONT: 22,
      FURNACE_SIDE: 23,
      CHEST_FRONT: 24,
      CHEST_SIDE: 25,
      CHEST_TOP: 26,
      PUMPKIN_SIDE: 27,
      PUMPKIN_TOP: 28,
      MOSSY_COBBLE: 29,
      WOOL_WHITE: 30,
      PIG_SKIN: 31,

      TALL_GRASS: 32,
      POPPY: 33,
      DANDELION: 34,
      SUGAR_CANE: 35,
      KELP: 36,
      TORCH_SIDE: 37,
      TORCH_TOP: 38,
      CLOUD: 39,
      SHEEP_FACE: 40,
      PIG_FACE: 41,
      CAMPFIRE_LOG: 42,
      LANTERN_SIDE: 43,
      LANTERN_TOP: 44,
      GLOWSTONE: 45,
      OBSIDIAN: 46,
      CRYING_OBSIDIAN: 47,
      GOLD_BLOCK: 48,
      NETHER_PORTAL: 49,
      FARMLAND: 50,
      WHEAT: 51,
      MELON_SIDE: 52,
      MELON_TOP: 53,
      HAY_SIDE: 54,
      HAY_TOP: 55,
      CORAL_PINK: 56,
      CORAL_BLUE: 57,
      CORAL_ORANGE: 58,
      SEA_PICKLE: 59,
      BEE_FACE: 60,
      BEE_BODY: 61,
      SQUID_SKIN: 62,
      FISH_ORANGE: 63,
      STONE_BRICKS: 64,
      DEEPSLATE_BRICKS: 65,
      ROYAL_BANNER: 66,
      EMERALD_BLOCK: 67,
      BEACON_BEAM: 68,
      FLOWERING_VINE: 69,
      LILY_PAD: 70,
      LOTUS_PINK: 71,
      BAMBOO: 72,
      REEDS: 73,
      WATERFALL: 74,
      MOSS: 75,
      AZALEA_LEAVES: 76,
      PODZOL: 77,
      PINE_LEAVES: 78,
      FERN: 79,
      BLUE_ORCHID: 80,
      SNOW: 81,
      BIRD_BODY: 82,
      BIRD_WING: 83,
      CHERRY_LEAVES: 84,
      CHERRY_LOG_SIDE: 85,
      AUTUMN_LEAVES: 86,
      WARPED_LEAVES: 87,
      PINK_PETALS: 88,
    };

    function createTextureAtlas() {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = false;

      function drawTile(index: number, fn: (set: (x: number, y: number, r: number, g: number, b: number, a?: number) => void, rng: () => number) => void) {
        const tx = (index % 16) * 16;
        const ty = Math.floor(index / 16) * 16;
        const img = ctx.createImageData(16, 16);
        const rng = mulberry32(9001 + index * 313);
        const set = (x: number, y: number, r: number, g: number, b: number, a = 255) => {
          if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
          const p = (y * 16 + x) * 4;
          img.data[p] = Math.max(0, Math.min(255, r | 0));
          img.data[p + 1] = Math.max(0, Math.min(255, g | 0));
          img.data[p + 2] = Math.max(0, Math.min(255, b | 0));
          img.data[p + 3] = a | 0;
        };
        fn(set, rng);
        ctx.putImageData(img, tx, ty);
      }

      const vary = (base: number[], amt: number, rng: () => number): number[] => {
        const d = (rng() - 0.5) * amt;
        return [base[0] + d, base[1] + d, base[2] + d];
      };

      // 0: Grass Top (rich lush forest-emerald mottling)
      drawTile(TILE.GRASS_TOP, (set, rng) => {
        const palette = [
          [88, 156, 66],
          [78, 144, 58],
          [102, 168, 72],
          [72, 134, 52],
          [108, 174, 78],
        ];
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const c = palette[Math.floor(rng() * palette.length)];
            set(x, y, c[0], c[1], c[2]);
          }
        }
      });

      // 2: Dirt
      drawTile(TILE.DIRT, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const r = rng();
            if (r < 0.08) set(x, y, 95, 92, 90);
            else if (r < 0.35) set(x, y, 114, 80, 54);
            else if (r < 0.72) set(x, y, 134, 96, 67);
            else set(x, y, 148, 108, 76);
          }
        }
      });

      // 1: Grass Side (dirt + overhanging grass fringe)
      drawTile(TILE.GRASS_SIDE, (set, rng) => {
        const overhang = [3, 4, 3, 2, 3, 4, 5, 3, 2, 3, 4, 3, 4, 5, 3, 2];
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const oh = overhang[x];
            if (y < oh) {
              const g = rng() < 0.5 ? [92, 158, 66] : [76, 138, 56];
              if (y === oh - 1) set(x, y, g[0] - 16, g[1] - 18, g[2] - 10);
              else set(x, y, g[0], g[1], g[2]);
            } else if (y === oh) {
              set(x, y, 96, 68, 46); // shadow under grass lip
            } else {
              const r = rng();
              if (r < 0.07) set(x, y, 95, 92, 90);
              else if (r < 0.4) set(x, y, 118, 84, 57);
              else if (r < 0.78) set(x, y, 134, 96, 67);
              else set(x, y, 147, 106, 75);
            }
          }
        }
      });

      // 3: Sand
      drawTile(TILE.SAND, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const c = vary([222, 212, 164], 22, rng);
            if (rng() < 0.08) set(x, y, 198, 186, 138);
            else set(x, y, c[0], c[1], c[2]);
          }
        }
      });

      // 4: Stone
      drawTile(TILE.STONE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const streak = hash2(x >> 1, y, 77);
            const v = 114 + Math.floor((streak - 0.5) * 26 + (rng() - 0.5) * 14);
            set(x, y, v, v, v + 2);
          }
        }
      });

      // 5: Cobblestone
      drawTile(TILE.COBBLESTONE, (set, rng) => {
        const mortar = [72, 72, 74];
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const cell = hash2(Math.floor(x / 4), Math.floor(y / 4), 51);
            const isEdge =
              (x % 4 === 0 && ((y + Math.floor(x / 4) * 2) % 4 !== 1)) ||
              (y % 4 === 0 && ((x + Math.floor(y / 4)) % 4 !== 2));
            if (isEdge) {
              set(x, y, mortar[0], mortar[1], mortar[2]);
            } else {
              const b = 108 + Math.floor(cell * 45 + (rng() - 0.5) * 16);
              set(x, y, b, b, b + 2);
            }
          }
        }
      });

      // 29: Mossy Cobblestone
      drawTile(TILE.MOSSY_COBBLE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const isEdge = x % 4 === 0 || y % 4 === 0;
            const moss = hash2(x >> 1, y >> 1, 222) > 0.56;
            if (moss && (isEdge || rng() < 0.72)) {
              set(x, y, 74 + rng() * 24, 128 + rng() * 28, 62 + rng() * 18);
            } else if (isEdge) {
              set(x, y, 70, 72, 70);
            } else {
              const b = 112 + rng() * 34;
              set(x, y, b, b, b);
            }
          }
        }
      });

      // 6: Oak Log Side
      drawTile(TILE.OAK_LOG_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const col = hash2(x, 0, 12);
            const ridge = (x % 3 === 0 || col > 0.65) ? -14 : 8;
            const d = (rng() - 0.5) * 14 + ridge;
            set(x, y, 106 + d, 82 + d * 0.8, 50 + d * 0.6);
          }
        }
      });

      // 7: Oak Log Top (concentric rings)
      drawTile(TILE.OAK_LOG_TOP, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const dx = Math.abs(x - 7.5);
            const dy = Math.abs(y - 7.5);
            const dist = Math.max(dx, dy);
            if (dist > 6.2) {
              set(x, y, 96 + rng() * 16, 74 + rng() * 14, 45 + rng() * 10);
            } else if (Math.floor(dist) % 2 === 0) {
              set(x, y, 184 + rng() * 14, 146 + rng() * 12, 92 + rng() * 10);
            } else {
              set(x, y, 154 + rng() * 12, 118 + rng() * 10, 72 + rng() * 8);
            }
          }
        }
      });

      // 8: Oak Leaves (alpha-cutout clusters)
      drawTile(TILE.OAK_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const hole = rng() < 0.21;
            if (hole) {
              set(x, y, 0, 0, 0, 0);
            } else {
              const r = rng();
              if (r < 0.25) set(x, y, 42, 92, 34, 255);
              else if (r < 0.7) set(x, y, 64, 128, 48, 255);
              else set(x, y, 88, 156, 62, 255);
            }
          }
        }
      });

      // 9: Birch Log Side
      drawTile(TILE.BIRCH_LOG_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const w = 224 + rng() * 20;
            set(x, y, w, w - 3, w - 10);
          }
        }
        const marks = [[2,2,4],[9,3,3],[4,7,5],[11,9,4],[1,12,3],[7,14,5]];
        for (const [mx, my, len] of marks) {
          for (let k = 0; k < len; k++) {
            set((mx + k) % 16, my, 46, 46, 44);
            if (rng() < 0.5) set((mx + k) % 16, (my + 1) % 16, 75, 74, 70);
          }
        }
      });

      // 10: Birch Leaves
      drawTile(TILE.BIRCH_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (rng() < 0.2) {
              set(x, y, 0, 0, 0, 0);
            } else {
              const r = rng();
              if (r < 0.28) set(x, y, 62, 110, 46, 255);
              else if (r < 0.72) set(x, y, 88, 146, 62, 255);
              else set(x, y, 116, 174, 80, 255);
            }
          }
        }
      });

      // 11: Oak Planks
      drawTile(TILE.OAK_PLANKS, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const plankRow = Math.floor(y / 4);
            const seamH = y % 4 === 0;
            const seamV = x === ((plankRow * 5 + 3) % 16);
            if (seamH || seamV) {
              set(x, y, 116, 88, 50);
            } else {
              const d = (rng() - 0.5) * 16 + (y % 4 === 1 ? 10 : 0);
              set(x, y, 168 + d, 134 + d * 0.85, 82 + d * 0.65);
            }
          }
        }
      });

      // 12: Water
      drawTile(TILE.WATER, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const wave = Math.sin((x + y) * 0.8) * 10;
            const c = rng() < 0.14 ? 22 : 0;
            set(x, y, 42 + c, 118 + wave + c, 218 + wave * 0.6 + c, 210);
          }
        }
      });

      // 13: Gravel
      drawTile(TILE.GRAVEL, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const r = rng();
            if (r < 0.25) set(x, y, 102, 98, 96);
            else if (r < 0.55) set(x, y, 132, 128, 124);
            else if (r < 0.85) set(x, y, 152, 146, 140);
            else set(x, y, 168, 158, 148);
          }
        }
      });

      // 14: Clay
      drawTile(TILE.CLAY, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const c = vary([158, 166, 180], 12, rng);
            set(x, y, c[0], c[1], c[2]);
          }
        }
      });

      // 15: Sandstone
      drawTile(TILE.SANDSTONE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const band = (y === 4 || y === 11) ? -18 : (y < 4 ? 10 : 0);
            const c = vary([212 + band, 200 + band, 152 + band], 14, rng);
            set(x, y, c[0], c[1], c[2]);
          }
        }
      });

      // Ores (16..19)
      function drawOre(index: number, oreColor: number[], highlight: number[]) {
        drawTile(index, (set, rng) => {
          for (let y = 0; y < 16; y++) {
            for (let x = 0; x < 16; x++) {
              const v = 116 + (rng() - 0.5) * 22;
              set(x, y, v, v, v + 2);
            }
          }
          const spots = [[3,3],[4,3],[4,4],[10,2],[11,3],[11,2],[6,8],[7,8],[7,9],[2,11],[3,12],[11,11],[12,11],[12,12]];
          for (let i = 0; i < spots.length; i++) {
            const [ox, oy] = spots[i];
            const col = i % 3 === 0 ? highlight : oreColor;
            set(ox, oy, col[0], col[1], col[2]);
          }
        });
      }
      drawOre(TILE.COAL_ORE, [34, 34, 38], [58, 58, 62]);
      drawOre(TILE.IRON_ORE, [202, 165, 134], [228, 198, 170]);
      drawOre(TILE.GOLD_ORE, [242, 204, 52], [255, 240, 128]);
      drawOre(TILE.DIAMOND_ORE, [64, 218, 224], [156, 252, 255]);

      // 20: Crafting Table Top
      drawTile(TILE.CRAFTING_TOP, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (x === 0 || x === 15 || y === 0 || y === 15) {
              set(x, y, 102, 68, 38);
            } else if (x === 5 || x === 10 || y === 5 || y === 10) {
              set(x, y, 64, 42, 24);
            } else {
              const c = vary([174, 126, 78], 14, rng);
              set(x, y, c[0], c[1], c[2]);
            }
          }
        }
      });

      // 21: Crafting Table Side
      drawTile(TILE.CRAFTING_SIDE, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (y < 3) set(x, y, 112, 76, 44);
            else if (y === 3) set(x, y, 64, 42, 24);
            else {
              const seam = y % 4 === 0;
              set(x, y, seam ? 116 : 168, seam ? 86 : 132, seam ? 50 : 80);
            }
          }
        }
        // tool silhouettes
        for (let y = 5; y <= 11; y++) { set(4, y, 60, 62, 68); set(11, y, 64, 46, 32); }
        set(3, 5, 180, 185, 192); set(5, 5, 180, 185, 192);
        set(10, 6, 175, 180, 188); set(12, 6, 175, 180, 188);
      });

      // 22: Furnace Front (lit!)
      drawTile(TILE.FURNACE_FRONT, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const v = 114 + (rng() - 0.5) * 20;
            set(x, y, v, v, v);
          }
        }
        // top slot
        for (let y = 3; y <= 5; y++) for (let x = 4; x <= 11; x++) set(x, y, 42, 42, 46);
        // glowing firebox
        for (let y = 9; y <= 13; y++) {
          for (let x = 4; x <= 11; x++) {
            if (y >= 11) set(x, y, 255, 138 + rng() * 80, 32);
            else set(x, y, 68, 30, 18);
          }
        }
      });

      // 23: Furnace Side
      drawTile(TILE.FURNACE_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const border = y === 0 || y === 15 || y === 7;
            const v = border ? 82 : 120 + (rng() - 0.5) * 18;
            set(x, y, v, v, v);
          }
        }
      });

      // 24..26: Chest
      drawTile(TILE.CHEST_FRONT, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const border = x <= 1 || x >= 14 || y <= 1 || y >= 14 || y === 6;
            if (border) set(x, y, 72, 48, 22);
            else {
              const c = vary([168, 120, 52], 14, rng);
              set(x, y, c[0], c[1], c[2]);
            }
          }
        }
        for (let y = 5; y <= 8; y++) for (let x = 7; x <= 8; x++) set(x, y, 210, 214, 222);
      });
      drawTile(TILE.CHEST_SIDE, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const border = x <= 1 || x >= 14 || y <= 1 || y >= 14 || y === 6;
            if (border) set(x, y, 72, 48, 22);
            else set(x, y, 165, 118, 50);
          }
        }
      });
      drawTile(TILE.CHEST_TOP, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const border = x <= 1 || x >= 14 || y <= 1 || y >= 14;
            set(x, y, border ? 72 : 172, border ? 48 : 124, border ? 22 : 54);
          }
        }
      });

      // 27..28: Pumpkin
      drawTile(TILE.PUMPKIN_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const rib = x % 4 === 0 ? -24 : 0;
            const c = vary([216 + rib, 126 + rib * 0.7, 24], 12, rng);
            set(x, y, c[0], c[1], c[2]);
          }
        }
      });
      drawTile(TILE.PUMPKIN_TOP, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const stem = x >= 6 && x <= 9 && y >= 6 && y <= 9;
            if (stem) set(x, y, 108, 122, 54);
            else set(x, y, 210, 120, 22);
          }
        }
      });

      // 30: White Wool
      drawTile(TILE.WOOL_WHITE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const w = 232 + (rng() - 0.5) * 18;
            set(x, y, w, w, w - 4);
          }
        }
      });

      // 31: Pig Skin
      drawTile(TILE.PIG_SKIN, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const c = vary([242, 168, 174], 10, rng);
            set(x, y, c[0], c[1], c[2]);
          }
        }
      });

      // 32: Tall Grass (alpha-cutout blades)
      drawTile(TILE.TALL_GRASS, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        const blades = [2, 4, 6, 8, 10, 12, 14];
        for (const bx of blades) {
          const h = 7 + Math.floor(rng() * 7);
          const lean = rng() < 0.5 ? 0 : (rng() < 0.5 ? -1 : 1);
          for (let y = 15; y >= 16 - h; y--) {
            const px = Math.max(0, Math.min(15, bx + (y < 10 ? lean : 0)));
            const shade = y < 10 ? [116, 186, 74] : [82, 146, 52];
            set(px, y, shade[0], shade[1], shade[2], 255);
          }
        }
      });

      // 33: Poppy
      drawTile(TILE.POPPY, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (let y = 8; y < 16; y++) set(8, y, 62, 128, 44, 255);
        set(7, 12, 74, 142, 52, 255);
        set(9, 10, 74, 142, 52, 255);
        const petals = [[7,4],[8,4],[9,4],[6,5],[7,5],[8,5],[9,5],[10,5],[6,6],[7,6],[8,6],[9,6],[10,6],[7,7],[8,7],[9,7]];
        for (const [px, py] of petals) set(px, py, 224, 36, 36, 255);
        set(8, 6, 36, 22, 22, 255);
        set(7, 5, 248, 76, 64, 255);
      });

      // 34: Dandelion
      drawTile(TILE.DANDELION, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (let y = 8; y < 16; y++) set(8, y, 68, 134, 48, 255);
        set(7, 13, 82, 152, 56, 255);
        for (let y = 5; y <= 7; y++) {
          for (let x = 6; x <= 10; x++) {
            set(x, y, (x === 8 && y === 6) ? 210 : 252, (x === 8 && y === 6) ? 162 : 226, 44, 255);
          }
        }
        set(7, 4, 255, 236, 74, 255);
        set(9, 4, 255, 236, 74, 255);
      });

      // 35: Sugar Cane
      drawTile(TILE.SUGAR_CANE, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        const stalks = [3, 7, 12];
        for (const sx of stalks) {
          for (let y = 0; y < 16; y++) {
            const node = y % 5 === 0;
            set(sx, y, node ? 116 : 142, node ? 166 : 204, node ? 72 : 96, 255);
            set(sx + 1, y, node ? 104 : 128, node ? 152 : 188, node ? 64 : 84, 255);
            if (node && rng() < 0.7) set(sx - 1, y, 134, 194, 88, 255);
          }
        }
      });

      // 36: Kelp
      drawTile(TILE.KELP, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        let cx = 8;
        for (let y = 0; y < 16; y++) {
          if (y % 3 === 0) cx += rng() < 0.5 ? -1 : 1;
          cx = Math.max(4, Math.min(11, cx));
          set(cx, y, 48, 126, 56, 255);
          set(cx + 1, y, 62, 148, 68, 255);
          if (y % 2 === 0) set(cx - 1, y, 42, 112, 48, 255);
        }
      });

      // 37: Torch Side
      drawTile(TILE.TORCH_SIDE, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (y < 4) set(x, y, 255, y < 2 ? 236 : 162, y < 2 ? 120 : 42, 255);
            else set(x, y, 124, 88, 48, 255);
          }
        }
      });

      // 38: Torch Top
      drawTile(TILE.TORCH_TOP, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 255, 224, 108, 255);
      });

      // 39: Cloud
      drawTile(TILE.CLOUD, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 248, 251, 255, 232);
      });

      // 40: Sheep Face
      drawTile(TILE.SHEEP_FACE, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const woolRim = y < 3 || x < 2 || x > 13;
            if (woolRim) set(x, y, 236, 236, 232);
            else set(x, y, 214, 182, 162);
          }
        }
        // eyes + nose
        set(3, 6, 255, 255, 255); set(4, 6, 30, 30, 30);
        set(11, 6, 30, 30, 30); set(12, 6, 255, 255, 255);
        for (let y = 10; y <= 13; y++) for (let x = 6; x <= 9; x++) set(x, y, 228, 154, 154);
      });

      // 41: Pig Face
      drawTile(TILE.PIG_FACE, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 242, 168, 174);
        set(2, 6, 255, 255, 255); set(3, 6, 30, 30, 30);
        set(12, 6, 30, 30, 30); set(13, 6, 255, 255, 255);
        for (let y = 9; y <= 12; y++) for (let x = 5; x <= 10; x++) set(x, y, 232, 132, 142);
        set(6, 10, 96, 46, 52); set(9, 10, 96, 46, 52);
      });

      // 42: Campfire Log
      drawTile(TILE.CAMPFIRE_LOG, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const ember = y > 10 && rng() < 0.35;
            if (ember) set(x, y, 255, 118 + rng() * 90, 22);
            else { const d = (rng() - 0.5) * 18; set(x, y, 86 + d, 64 + d, 42 + d); }
          }
        }
      });

      // 43..44: Lantern
      drawTile(TILE.LANTERN_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const frame = x <= 2 || x >= 13 || y <= 2 || y >= 13;
            if (frame) set(x, y, 52, 56, 66);
            else set(x, y, 255, 200 + rng() * 45, 92);
          }
        }
      });
      drawTile(TILE.LANTERN_TOP, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 54, 58, 68);
        for (let y = 5; y <= 10; y++) for (let x = 5; x <= 10; x++) set(x, y, 92, 96, 108);
      });

      // 45: Glowstone
      drawTile(TILE.GLOWSTONE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const r = rng();
            if (r < 0.25) set(x, y, 162, 116, 52);
            else if (r < 0.65) set(x, y, 242, 202, 108);
            else set(x, y, 255, 238, 168);
          }
        }
      });

      // 46: Obsidian
      drawTile(TILE.OBSIDIAN, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const r = rng();
            if (r < 0.2) set(x, y, 52, 32, 82);
            else if (r < 0.65) set(x, y, 26, 18, 42);
            else set(x, y, 14, 10, 24);
          }
        }
      });

      // 47: Crying Obsidian
      drawTile(TILE.CRYING_OBSIDIAN, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const tear = (x === 3 && y >= 5 && y <= 11) || (x === 11 && y >= 3 && y <= 9) || (x === 7 && y >= 8 && y <= 14);
            if (tear) set(x, y, 178, 72, 255);
            else if (rng() < 0.25) set(x, y, 64, 34, 108);
            else set(x, y, 24, 16, 40);
          }
        }
      });

      // 48: Gold Block
      drawTile(TILE.GOLD_BLOCK, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const rim = x === 0 || y === 0 || x === 15 || y === 15;
            if (rim) set(x, y, 212, 152, 26);
            else { const d = (rng() - 0.5) * 18; set(x, y, 250 + d, 212 + d, 58); }
          }
        }
      });

      // 49: Nether Portal (swirling purple)
      drawTile(TILE.NETHER_PORTAL, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const swirl = Math.sin((x - 7.5) * 0.6 + Math.cos((y - 7.5) * 0.6) * 2.0);
            set(x, y, 152 + swirl * 42 + rng() * 18, 46 + swirl * 18, 232 + swirl * 20, 215);
          }
        }
      });

      // 50: Farmland
      drawTile(TILE.FARMLAND, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const row = y % 4 === 0 ? -18 : 0;
            set(x, y, 78 + row + rng() * 12, 52 + row + rng() * 10, 34 + row * 0.5 + rng() * 8);
          }
        }
      });

      // 51: Wheat
      drawTile(TILE.WHEAT, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (const sx of [2, 5, 8, 11, 14]) {
          for (let y = 3; y < 16; y++) {
            if (y < 7) set(sx, y, 232 + rng() * 20, 198 + rng() * 20, 68, 255);
            else set(sx, y, 162, 168, 64, 255);
          }
        }
      });

      // 52..53: Melon
      drawTile(TILE.MELON_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const stripe = x % 4 === 0;
            if (stripe) set(x, y, 52 + rng() * 14, 108 + rng() * 16, 36);
            else set(x, y, 134 + rng() * 16, 178 + rng() * 18, 52);
          }
        }
      });
      drawTile(TILE.MELON_TOP, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const d = Math.hypot(x - 7.5, y - 7.5);
            if (d < 2.2) set(x, y, 62, 112, 42);
            else set(x, y, 128 + rng() * 20, 172 + rng() * 20, 50);
          }
        }
      });

      // 54..55: Hay Bale
      drawTile(TILE.HAY_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (y === 5 || y === 10) set(x, y, 178, 48, 42);
            else { const d = (rng() - 0.5) * 24; set(x, y, 214 + d, 182 + d, 68 + d * 0.5); }
          }
        }
      });
      drawTile(TILE.HAY_TOP, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = (rng() - 0.5) * 26; set(x, y, 210 + d, 178 + d, 66); }
      });

      // 56..58: Corals
      function drawCoral(idxT: number, c1: number[], c2: number[]) {
        drawTile(idxT, (set, rng) => {
          for (let y = 0; y < 16; y++) {
            for (let x = 0; x < 16; x++) {
              const hole = (x + y * 3) % 5 === 0 && rng() < 0.45;
              const col = hole ? c2 : c1;
              const d = (rng() - 0.5) * 20;
              set(x, y, col[0] + d, col[1] + d, col[2] + d);
            }
          }
        });
      }
      drawCoral(TILE.CORAL_PINK, [224, 92, 168], [156, 48, 108]);
      drawCoral(TILE.CORAL_BLUE, [62, 118, 224], [36, 72, 168]);
      drawCoral(TILE.CORAL_ORANGE, [238, 126, 48], [178, 74, 24]);

      // 59: Sea Pickle
      drawTile(TILE.SEA_PICKLE, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 86, 134, 72);
        for (let y = 0; y <= 3; y++) for (let x = 4; x <= 11; x++) set(x, y, 134, 246, 198);
      });

      // 60..61: Bee
      drawTile(TILE.BEE_FACE, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 244, 198, 42);
        for (let y = 5; y <= 9; y++) {
          for (let x = 2; x <= 4; x++) set(x, y, 24, 24, 28);
          for (let x = 11; x <= 13; x++) set(x, y, 24, 24, 28);
        }
        set(3, 6, 140, 225, 255); set(12, 6, 140, 225, 255);
      });
      drawTile(TILE.BEE_BODY, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const stripe = Math.floor(x / 4) % 2 === 1;
            set(x, y, stripe ? 38 : 244, stripe ? 32 : 198, stripe ? 28 : 42);
          }
        }
      });

      // 62: Squid Skin
      drawTile(TILE.SQUID_SKIN, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 66 + rng() * 18, 92 + rng() * 22, 134 + rng() * 24);
      });

      // 63: Fish Orange
      drawTile(TILE.FISH_ORANGE, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const band = (x >= 5 && x <= 7) || (x >= 11 && x <= 13);
            set(x, y, band ? 245 : 242, band ? 245 : 118, band ? 245 : 42);
          }
        }
      });

      // 64: Stone Bricks
      drawTile(TILE.STONE_BRICKS, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const row = Math.floor(y / 8);
            const mortar = y % 8 === 0 || (x + row * 8) % 16 === 0;
            if (mortar) set(x, y, 78, 80, 84);
            else {
              const v = 126 + (rng() - 0.5) * 18 + (y % 8 === 1 ? 10 : 0);
              set(x, y, v, v, v + 3);
            }
          }
        }
      });

      // 65: Deepslate Bricks (dark royal trim)
      drawTile(TILE.DEEPSLATE_BRICKS, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const row = Math.floor(y / 8);
            const mortar = y % 8 === 0 || (x + row * 8) % 16 === 0;
            if (mortar) set(x, y, 28, 30, 36);
            else {
              const v = 56 + (rng() - 0.5) * 14 + (y % 8 === 1 ? 8 : 0);
              set(x, y, v, v + 2, v + 6);
            }
          }
        }
      });

      // 66: Royal Purple & Gold Banner
      drawTile(TILE.ROYAL_BANNER, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const border = x <= 1 || x >= 14 || y <= 1 || y >= 14;
            const crown = (y >= 5 && y <= 10 && x >= 4 && x <= 11 && ((y === 10) || (x === 4 || x === 7 || x === 8 || x === 11) || (y >= 7 && x >= 5 && x <= 10)));
            if (border || crown) set(x, y, 246 + rng() * 9, 202, 48);
            else set(x, y, 104 + rng() * 14, 34, 152 + rng() * 14);
          }
        }
      });

      // 67: Emerald Block
      drawTile(TILE.EMERALD_BLOCK, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const rim = x === 0 || y === 0 || x === 15 || y === 15;
            if (rim) set(x, y, 24, 148, 66);
            else { const d = (rng() - 0.5) * 20; set(x, y, 48 + d, 212 + d, 102 + d * 0.5); }
          }
        }
      });

      // 68: Beacon Beam
      drawTile(TILE.BEACON_BEAM, (set) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const core = x >= 4 && x <= 11;
            set(x, y, core ? 185 : 95, core ? 255 : 235, 255, core ? 215 : 130);
          }
        }
      });

      // 69: Hanging Flowering Vine (emerald vine + white/pink blossoms)
      drawTile(TILE.FLOWERING_VINE, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (const sx of [3, 8, 12]) {
          for (let y = 0; y < 16; y++) {
            if (y > 12 && sx !== 8 && rng() < 0.45) continue;
            const sway = Math.round(Math.sin(y * 0.55 + sx) * 0.8);
            const px = Math.max(0, Math.min(15, sx + sway));
            set(px, y, 52 + rng() * 24, 134 + rng() * 34, 48 + rng() * 18, 255);
            if (rng() < 0.45) set(Math.min(15, px + 1), y, 68, 152, 58, 255);
            if (rng() < 0.14) {
              const pink = rng() < 0.45;
              set(px, y, pink ? 252 : 248, pink ? 182 : 246, pink ? 204 : 232, 255);
            }
          }
        }
      });

      // 70: Lily Pad (slotted emerald water leaf)
      drawTile(TILE.LILY_PAD, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (let y = 1; y < 15; y++) {
          for (let x = 1; x < 15; x++) {
            const d = Math.hypot(x - 7.5, y - 7.5);
            const notch = x >= 7 && x <= 14 && Math.abs(y - 7.5) <= (x - 7) * 0.42;
            if (d <= 6.4 && !notch) {
              const edge = d > 5.3;
              set(x, y, edge ? 44 : 66 + rng() * 22, edge ? 116 : 158 + rng() * 26, edge ? 42 : 58 + rng() * 18, 255);
            }
          }
        }
      });

      // 71: Pink Water Lotus Bloom
      drawTile(TILE.LOTUS_PINK, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        const petals = [
          [7,4],[8,4],[6,5],[7,5],[8,5],[9,5],[5,6],[6,6],[7,6],[8,6],[9,6],[10,6],
          [4,7],[5,7],[6,7],[9,7],[10,7],[11,7],[5,8],[6,8],[7,8],[8,8],[9,8],[10,8],
          [4,9],[6,9],[7,9],[8,9],[9,9],[11,9],[5,10],[6,10],[7,10],[8,10],[9,10],[10,10],
          [6,11],[7,11],[8,11],[9,11],
        ];
        for (const [px, py] of petals) {
          set(px, py, 248 + rng() * 7, 152 + rng() * 34, 186 + rng() * 24, 255);
        }
        set(7, 7, 255, 224, 96, 255); set(8, 7, 255, 224, 96, 255);
        set(7, 8, 255, 208, 74, 255); set(8, 8, 255, 208, 74, 255);
      });

      // 72: Bamboo Stalk (segmented vibrant green)
      drawTile(TILE.BAMBOO, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (let y = 0; y < 16; y++) {
          const joint = y % 5 === 0;
          for (let x = 6; x <= 9; x++) {
            set(x, y, joint ? 124 : 88 + rng() * 14, joint ? 196 : 168 + rng() * 20, joint ? 64 : 46 + rng() * 12, 255);
          }
          if (y === 3 || y === 11) { set(4, y, 96, 178, 52, 255); set(5, y, 96, 178, 52, 255); }
          if (y === 7) { set(10, y, 96, 178, 52, 255); set(11, y, 96, 178, 52, 255); }
        }
      });

      // 73: Cattails & Reeds
      drawTile(TILE.REEDS, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (const [sx, topY, hasHead] of [[4, 3, true], [8, 1, true], [12, 5, false]] as [number, number, boolean][]) {
          for (let y = topY; y < 16; y++) set(sx, y, 74, 142, 52, 255);
          if (hasHead) {
            for (let y = topY + 1; y <= topY + 4; y++) {
              set(sx - 1, y, 118, 72, 38, 255);
              set(sx, y, 134, 84, 46, 255);
            }
          }
        }
      });

      // 74: Animated Waterfall White-Foam Streaks
      drawTile(TILE.WATERFALL, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const streak = (x % 3 === 0 || (x + y) % 5 === 0) ? 1 : 0;
            const foam = rng() < 0.28 || streak;
            if (foam) set(x, y, 214 + rng() * 38, 244 + rng() * 11, 255, 210);
            else set(x, y, 64 + rng() * 26, 168 + rng() * 28, 224 + rng() * 24, 175);
          }
        }
      });

      // 75: Velvety Lush Moss Block
      drawTile(TILE.MOSS, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const d = (rng() - 0.5) * 26;
            set(x, y, 76 + d, 146 + d, 48 + d * 0.6);
          }
        }
      });

      // 76: Flowering Azalea Canopy Leaves
      drawTile(TILE.AZALEA_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (rng() < 0.16) { set(x, y, 0, 0, 0, 0); continue; }
            const r = rng();
            if (r < 0.11) set(x, y, 250, 178, 206, 255);
            else if (r < 0.18) set(x, y, 250, 246, 232, 255);
            else if (r < 0.55) set(x, y, 62 + rng() * 18, 134 + rng() * 24, 48 + rng() * 12, 255);
            else set(x, y, 88 + rng() * 22, 168 + rng() * 24, 62 + rng() * 16, 255);
          }
        }
      });

      // 77: Forest Podzol (rich earthy leaf-litter & mossy soil)
      drawTile(TILE.PODZOL, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const r = rng();
            if (r < 0.14) set(x, y, 74, 114, 44);
            else if (r < 0.45) set(x, y, 92, 62, 38);
            else if (r < 0.80) set(x, y, 112, 74, 44);
            else set(x, y, 126, 86, 52);
          }
        }
      });

      // 78: Evergreen Pine / Spruce Needles (deep emerald mountain foliage)
      drawTile(TILE.PINE_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (rng() < 0.14) { set(x, y, 0, 0, 0, 0); continue; }
            const r = rng();
            if (r < 0.35) set(x, y, 36, 84, 44, 255);
            else if (r < 0.78) set(x, y, 48, 106, 54, 255);
            else set(x, y, 62, 124, 64, 255);
          }
        }
      });

      // 79: Woodland Fern
      drawTile(TILE.FERN, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (const [cx, lean] of [[4, -1], [8, 0], [12, 1]] as [number, number][]) {
          for (let y = 4; y < 16; y++) {
            const px = Math.max(0, Math.min(15, cx + (y < 9 ? lean : 0)));
            set(px, y, 64 + rng() * 18, 146 + rng() * 24, 54 + rng() * 12, 255);
            if (y % 2 === 0 && y < 14) {
              set(Math.max(0, px - 1), y, 84, 166, 66, 255);
              set(Math.min(15, px + 1), y, 52, 128, 44, 255);
            }
          }
        }
      });

      // 80: Glowing Cyan-Blue Swamp/Magic Forest Orchid
      drawTile(TILE.BLUE_ORCHID, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (let y = 7; y < 16; y++) set(8, y, 58, 128, 52, 255);
        set(7, 12, 74, 146, 62, 255); set(9, 11, 74, 146, 62, 255);
        for (const [px, py] of [[6,4],[7,3],[8,4],[9,3],[10,4],[6,6],[7,5],[8,6],[9,5],[10,6],[7,7],[9,7]]) {
          set(px, py, 72 + rng() * 26, 212 + rng() * 34, 248, 255);
        }
        set(8, 5, 224, 252, 255, 255);
      });

      // 81: Crisp Alpine Snow Cap
      drawTile(TILE.SNOW, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const v = 238 + rng() * 17;
            set(x, y, v - 4, v, 255);
          }
        }
      });

      // 82..83: Island Bird Body & Wing
      drawTile(TILE.BIRD_BODY, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 242, 246, 250);
        for (let y = 4; y <= 7; y++) for (let x = 4; x <= 6; x++) set(x, y, 28, 32, 38);
        for (let y = 8; y <= 10; y++) for (let x = 6; x <= 9; x++) set(x, y, 246, 178, 52);
      });
      drawTile(TILE.BIRD_WING, (set) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, x > 10 ? 196 : 238, x > 10 ? 206 : 242, x > 10 ? 222 : 248);
      });

      // 84..85: Cherry Blossom Leaves & Bark
      drawTile(TILE.CHERRY_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (rng() < 0.16) { set(x, y, 0, 0, 0, 0); continue; }
            const r = rng();
            if (r < 0.25) set(x, y, 255, 212, 228, 255);
            else if (r < 0.68) set(x, y, 246, 166, 202, 255);
            else set(x, y, 224, 134, 176, 255);
          }
        }
      });
      drawTile(TILE.CHERRY_LOG_SIDE, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const stripe = y % 4 === 1 && rng() < 0.45;
            if (stripe) set(x, y, 108, 70, 82);
            else { const d = (rng() - 0.5) * 14; set(x, y, 66 + d, 42 + d, 52 + d); }
          }
        }
      });

      // 86: Golden Autumn Leaves (warm amber/gold foliage framing Prizes)
      drawTile(TILE.AUTUMN_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (rng() < 0.16) { set(x, y, 0, 0, 0, 0); continue; }
            const r = rng();
            if (r < 0.30) set(x, y, 244, 178, 44, 255);
            else if (r < 0.72) set(x, y, 224, 134, 34, 255);
            else set(x, y, 186, 86, 28, 255);
          }
        }
      });

      // 87: Mystical Warped Teal/Violet Foliage (framing Sponsors & Crystal Cove)
      drawTile(TILE.WARPED_LEAVES, (set, rng) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (rng() < 0.15) { set(x, y, 0, 0, 0, 0); continue; }
            const r = rng();
            if (r < 0.28) set(x, y, 42, 188, 178, 255);
            else if (r < 0.72) set(x, y, 24, 138, 146, 255);
            else set(x, y, 118, 74, 182, 255);
          }
        }
      });

      // 88: Fallen Cherry Pink Petals Carpet (transparent scatter on grass)
      drawTile(TILE.PINK_PETALS, (set, rng) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) set(x, y, 0, 0, 0, 0);
        for (const [px, py] of [[3,3],[4,3],[3,4],[11,2],[12,3],[6,8],[7,9],[8,8],[2,12],[3,13],[12,11],[13,12],[9,13]]) {
          set(px, py, 252, 168 + rng() * 30, 206 + rng() * 24, 255);
          if (px + 1 < 16) set(px + 1, py, 244, 152, 194, 255);
        }
      });

      return canvas;
    }

    // =========================================================================
    // 3. BLOCK DEFINITIONS & VOXEL WORLD DATA (160 x 64 x 160 HACKTONIX ISLAND)
    // =========================================================================
    const WX = 160;
    const WY = 64;
    const WZ = 160;
    const WATER_LEVEL = 8;

    const B = {
      AIR: 0,
      GRASS: 1,
      DIRT: 2,
      SAND: 3,
      STONE: 4,
      COBBLESTONE: 5,
      OAK_LOG: 6,
      OAK_LEAVES: 7,
      BIRCH_LOG: 8,
      BIRCH_LEAVES: 9,
      OAK_PLANKS: 10,
      WATER: 11,
      GRAVEL: 12,
      CLAY: 13,
      SANDSTONE: 14,
      COAL_ORE: 15,
      IRON_ORE: 16,
      GOLD_ORE: 17,
      DIAMOND_ORE: 18,
      CRAFTING: 19,
      FURNACE: 20,
      CHEST: 21,
      PUMPKIN: 22,
      MOSSY_COBBLE: 23,
      GLOWSTONE: 24,
      OBSIDIAN: 25,
      CRYING_OBSIDIAN: 26,
      GOLD_BLOCK: 27,
      FARMLAND: 28,
      MELON: 29,
      HAY_BALE: 30,
      CORAL_PINK: 31,
      CORAL_BLUE: 32,
      CORAL_ORANGE: 33,
      STONE_BRICKS: 34,
      DEEPSLATE_BRICKS: 35,
      ROYAL_BANNER: 36,
      EMERALD_BLOCK: 37,
      MOSS: 38,
      AZALEA_LEAVES: 39,
      // Plants (cross billboards)
      TALL_GRASS: 40,
      POPPY: 41,
      DANDELION: 42,
      SUGAR_CANE: 43,
      KELP: 44,
      WHEAT: 45,
      // Translucent / Special Nature
      NETHER_PORTAL: 46,
      BAMBOO: 47,
      REEDS: 48,
      LOTUS: 49,
      // Special micro-blocks
      TORCH: 50,
      FENCE: 51,
      LANTERN: 52,
      CAMPFIRE: 53,
      SEA_PICKLE: 54,
      VINE: 55,
      LILY_PAD: 56,
      WATERFALL: 57,
      PODZOL: 58,
      PINE_LEAVES: 59,
      FERN: 60,
      BLUE_ORCHID: 61,
      SNOW: 62,
      CHERRY_LEAVES: 63,
      CHERRY_LOG: 64,
      AUTUMN_LEAVES: 65,
      WARPED_LEAVES: 66,
      PINK_PETALS: 67,
    };

    const isSolid = (id: number): boolean => ((id >= 1 && id <= 39) || id === B.PODZOL || id === B.PINE_LEAVES || id === B.SNOW || id === B.CHERRY_LEAVES || id === B.CHERRY_LOG || id === B.AUTUMN_LEAVES || id === B.WARPED_LEAVES) && id !== B.WATER;
    const isOpaque = (id: number): boolean => isSolid(id) && id !== B.OAK_LEAVES && id !== B.BIRCH_LEAVES && id !== B.AZALEA_LEAVES && id !== B.PINE_LEAVES && id !== B.CHERRY_LEAVES && id !== B.AUTUMN_LEAVES && id !== B.WARPED_LEAVES;
    const isPlant = (id: number): boolean => (id >= B.TALL_GRASS && id <= B.WHEAT) || id === B.BAMBOO || id === B.REEDS || id === B.FERN || id === B.BLUE_ORCHID;

    function getBlockTextures(id: number): number[] {
      // [top, bottom, +Z, -Z, +X, -X]
      switch (id) {
        case B.GRASS: return [TILE.GRASS_TOP, TILE.DIRT, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE];
        case B.DIRT: return [TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT];
        case B.SAND: return [TILE.SAND, TILE.SAND, TILE.SAND, TILE.SAND, TILE.SAND, TILE.SAND];
        case B.STONE: return [TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE];
        case B.COBBLESTONE: return [TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE, TILE.COBBLESTONE];
        case B.MOSSY_COBBLE: return [TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE, TILE.MOSSY_COBBLE];
        case B.OAK_LOG: return [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE];
        case B.OAK_LEAVES: return [TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES, TILE.OAK_LEAVES];
        case B.BIRCH_LOG: return [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.BIRCH_LOG_SIDE, TILE.BIRCH_LOG_SIDE, TILE.BIRCH_LOG_SIDE, TILE.BIRCH_LOG_SIDE];
        case B.BIRCH_LEAVES: return [TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES, TILE.BIRCH_LEAVES];
        case B.OAK_PLANKS: return [TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS];
        case B.WATER: return [TILE.WATER, TILE.WATER, TILE.WATER, TILE.WATER, TILE.WATER, TILE.WATER];
        case B.GRAVEL: return [TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL, TILE.GRAVEL];
        case B.CLAY: return [TILE.CLAY, TILE.CLAY, TILE.CLAY, TILE.CLAY, TILE.CLAY, TILE.CLAY];
        case B.SANDSTONE: return [TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE];
        case B.COAL_ORE: return [TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE, TILE.COAL_ORE];
        case B.IRON_ORE: return [TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE, TILE.IRON_ORE];
        case B.GOLD_ORE: return [TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE, TILE.GOLD_ORE];
        case B.DIAMOND_ORE: return [TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE, TILE.DIAMOND_ORE];
        case B.CRAFTING: return [TILE.CRAFTING_TOP, TILE.OAK_PLANKS, TILE.CRAFTING_SIDE, TILE.CRAFTING_SIDE, TILE.CRAFTING_SIDE, TILE.CRAFTING_SIDE];
        case B.FURNACE: return [TILE.FURNACE_SIDE, TILE.FURNACE_SIDE, TILE.FURNACE_FRONT, TILE.FURNACE_SIDE, TILE.FURNACE_SIDE, TILE.FURNACE_SIDE];
        case B.CHEST: return [TILE.CHEST_TOP, TILE.CHEST_TOP, TILE.CHEST_FRONT, TILE.CHEST_SIDE, TILE.CHEST_SIDE, TILE.CHEST_SIDE];
        case B.PUMPKIN: return [TILE.PUMPKIN_TOP, TILE.PUMPKIN_TOP, TILE.PUMPKIN_SIDE, TILE.PUMPKIN_SIDE, TILE.PUMPKIN_SIDE, TILE.PUMPKIN_SIDE];
        case B.GLOWSTONE: return [TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE, TILE.GLOWSTONE];
        case B.OBSIDIAN: return [TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN];
        case B.CRYING_OBSIDIAN: return [TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN, TILE.CRYING_OBSIDIAN];
        case B.GOLD_BLOCK: return [TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK];
        case B.FARMLAND: return [TILE.FARMLAND, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT, TILE.DIRT];
        case B.MELON: return [TILE.MELON_TOP, TILE.MELON_TOP, TILE.MELON_SIDE, TILE.MELON_SIDE, TILE.MELON_SIDE, TILE.MELON_SIDE];
        case B.HAY_BALE: return [TILE.HAY_TOP, TILE.HAY_TOP, TILE.HAY_SIDE, TILE.HAY_SIDE, TILE.HAY_SIDE, TILE.HAY_SIDE];
        case B.CORAL_PINK: return [TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK, TILE.CORAL_PINK];
        case B.CORAL_BLUE: return [TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE, TILE.CORAL_BLUE];
        case B.CORAL_ORANGE: return [TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE, TILE.CORAL_ORANGE];
        case B.STONE_BRICKS: return [TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS, TILE.STONE_BRICKS];
        case B.DEEPSLATE_BRICKS: return [TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS];
        case B.ROYAL_BANNER: return [TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER];
        case B.EMERALD_BLOCK: return [TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK, TILE.EMERALD_BLOCK];
        case B.MOSS: return [TILE.MOSS, TILE.MOSS, TILE.MOSS, TILE.MOSS, TILE.MOSS, TILE.MOSS];
        case B.AZALEA_LEAVES: return [TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES, TILE.AZALEA_LEAVES];
        case B.PODZOL: return [TILE.PODZOL, TILE.DIRT, TILE.PODZOL, TILE.PODZOL, TILE.PODZOL, TILE.PODZOL];
        case B.PINE_LEAVES: return [TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES, TILE.PINE_LEAVES];
        case B.SNOW: return [TILE.SNOW, TILE.STONE, TILE.SNOW, TILE.SNOW, TILE.SNOW, TILE.SNOW];
        case B.CHERRY_LEAVES: return [TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES, TILE.CHERRY_LEAVES];
        case B.CHERRY_LOG: return [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE];
        case B.AUTUMN_LEAVES: return [TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES, TILE.AUTUMN_LEAVES];
        case B.WARPED_LEAVES: return [TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES, TILE.WARPED_LEAVES];
        default: return [TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE, TILE.STONE];
      }
    }

    const world = new Uint8Array(WX * WY * WZ);
    const blockLight = new Uint8Array(WX * WY * WZ); // 0..15 Minecraft torchlight
    const idx = (x: number, y: number, z: number) => (y * WZ + z) * WX + x;
    const inBounds = (x: number, y: number, z: number) => x >= 0 && x < WX && y >= 0 && y < WY && z >= 0 && z < WZ;
    const getB = (x: number, y: number, z: number): number => (inBounds(x, y, z) ? world[idx(x, y, z)] : B.AIR);
    const setB = (x: number, y: number, z: number, v: number) => { if (inBounds(x, y, z)) world[idx(x, y, z)] = v; };

    const torchPositions: [number, number, number][] = [];
    const lanternFlickerPositions: [number, number, number][] = [];
    const campfirePositions: [number, number, number][] = [];
    const portalPositions: [number, number, number][] = [];
    const flowerPositions: [number, number, number][] = [];
    const cyanLightPositions: [number, number, number][] = [];
    const cherryPetalPositions: [number, number, number][] = [];
    const waterfallPositions: [number, number, number][] = [];
    const waterFireflyPositions: [number, number, number][] = [];

    function generateIsland() {
      world.fill(0);
      blockLight.fill(0);
      torchPositions.length = 0;
      lanternFlickerPositions.length = 0;
      campfirePositions.length = 0;
      portalPositions.length = 0;
      flowerPositions.length = 0;
      cyanLightPositions.length = 0;
      cherryPetalPositions.length = 0;
      waterfallPositions.length = 0;
      waterFireflyPositions.length = 0;
      const rng = mulberry32(1337);
      const heightMap = new Int32Array(WX * WZ);

      // 1. Sculpt Expansive 3-Zone Natural Island (160x64x160):
      //    Coral Atoll & Crescent Beach (+Z) -> Cherry Grove + Dense Forest Valley (Center) -> 360° Rising Misty Mountains (-Z)
      const gaussianHill = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, amp: number) => {
        const d2 = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2;
        return amp * Math.exp(-d2);
      };

      for (let z = 0; z < WZ; z++) {
        for (let x = 0; x < WX; x++) {
          const n = fbm2(x * 0.044, z * 0.044, 4, 1337);
          const detail = fbm2(x * 0.12, z * 0.12, 3, 4242);
          const mNoise = fbm2(x * 0.085, z * 0.085, 3, 909);

          // Wide organic island footprint centered at (80, 78)
          const ang = Math.atan2(z - 78.0, x - 80.0);
          const lobe = 1.0 + 0.12 * Math.sin(ang * 2.0 + 0.5) + 0.08 * Math.cos(ang * 3.0 - 0.6);
          const dist = Math.hypot((x - 80.0) / (58.0 * lobe), (z - 78.0) / (52.0 * lobe));

          // Wide front sandy crescent beach cove & gentle back cove
          const southCove = gaussianHill(x, z, 80.0, 118.0, 16.0, 8.5, 0.22);
          const radial = Math.max(0, 1.0 - dist * 0.96 - southCove);

          // Smooth beach -> forest valley elevation
          let h = 2.6 + smooth(Math.min(1, radial * 1.15)) * 8.4 + (n - 0.45) * 4.2 + (detail - 0.5) * 1.6;

          // Lush rolling Cherry Blossom & Forest hills across middle valley
          if (radial > 0.22) {
            h += gaussianHill(x, z, 46.0, 82.0, 16.0, 12.0, 3.0);
            h += gaussianHill(x, z, 114.0, 81.0, 16.0, 12.0, 2.8);
          }

          // Sweeping Asymmetrical Mountain Massif behind forest (rocky ridge, crags & spurs, 360° back continuity)
          const ridgeMask = radial > 0.10 ? smooth(Math.min(1, (radial - 0.10) / 0.24)) : 0;
          if (ridgeMask > 0) {
            const centerPeak = gaussianHill(x, z, 75.0, 44.0, 21.0, 13.5, 29.8);
            const eastSpur   = gaussianHill(x, z, 93.0, 47.0, 12.5, 9.5, 22.8);
            const northCrag  = gaussianHill(x, z, 84.0, 34.0, 15.0, 9.0, 19.5);
            const westPeak   = gaussianHill(x, z, 42.0, 51.0, 16.0, 13.0, 21.5);
            const eastPeak   = gaussianHill(x, z, 118.0, 51.0, 16.0, 13.0, 20.5);
            const foothills  = gaussianHill(x, z, 80.0, 59.0, 36.0, 11.0, 7.5);
            const asymStrata = (Math.sin(x * 0.24 + z * 0.14) * 2.1 + Math.cos(x * 0.14 - z * 0.22) * 1.4) * Math.min(1, centerPeak / 14);
            const peakAdd = Math.max(centerPeak, eastSpur, northCrag, westPeak, eastPeak) + foothills * 0.35 + (mNoise - 0.45) * 5.8 * Math.min(1, centerPeak / 13) + asymStrata;
            h += peakAdd * ridgeMask;
          }

          const borderDist = Math.min(x, WX - 1 - x, z, WZ - 1 - z);
          const borderFade = borderDist < 10 ? smooth(borderDist / 10.0) : 1.0;
          h = 2.0 + (h - 2.0) * borderFade;
          heightMap[z * WX + x] = Math.max(2, Math.min(WY - 10, Math.round(h)));
        }
      }

      // 2. Fill Terrain Strata: Crystal Beaches -> Dense Forest -> Granite/Snow Mountains (360°)
      for (let z = 0; z < WZ; z++) {
        for (let x = 0; x < WX; x++) {
          const h = heightMap[z * WX + x];
          const neighborDrop = Math.max(
            h - heightMap[Math.max(0, z - 1) * WX + x],
            h - heightMap[Math.min(WZ - 1, z + 1) * WX + x],
            h - heightMap[z * WX + Math.max(0, x - 1)],
            h - heightMap[z * WX + Math.min(WX - 1, x + 1)]
          );
          const isCliffSide = h >= 15 && neighborDrop >= 2;
          const isBeachSide = z >= 96 || h <= WATER_LEVEL + 2;

          for (let y = 0; y <= h; y++) {
            if (y === 0) { setB(x, y, z, B.STONE); continue; }
            if (h <= WATER_LEVEL) {
              if (y === h) {
                const sN = fbm2(x * 0.18, z * 0.18, 2, 777);
                if (h <= 4 && sN > 0.62) setB(x, y, z, B.GRAVEL);
                else if (h <= 6 && sN < 0.28) setB(x, y, z, B.CLAY);
                else setB(x, y, z, B.SAND);
              } else if (y >= h - 2) setB(x, y, z, B.SAND);
              else setB(x, y, z, B.STONE);
            } else if (h <= WATER_LEVEL + 2 && isBeachSide && (z >= 94 || z <= 32 || Math.abs(x - 80) > 46)) {
              if (y >= h - 2) setB(x, y, z, B.SAND);
              else if (y === h - 3) setB(x, y, z, B.SANDSTONE);
              else setB(x, y, z, B.STONE);
            } else if (h >= 33 && y === h) {
              setB(x, y, z, (h >= 35 && !isCliffSide) || rng() < 0.45 ? B.SNOW : ((x + z) % 5 === 0 ? B.DEEPSLATE_BRICKS : B.STONE));
            } else if (h >= 24) {
              if (y === h) {
                const isBasaltBand = ((x + y * 2 - z) % 7 === 0) && isCliffSide;
                setB(x, y, z, isBasaltBand ? B.DEEPSLATE_BRICKS : (isCliffSide ? (rng() < 0.35 ? B.COBBLESTONE : B.STONE) : (rng() < 0.42 ? B.MOSS : B.STONE)));
              } else {
                setB(x, y, z, (y % 6 === 0 && isCliffSide) ? B.DEEPSLATE_BRICKS : B.STONE);
              }
            } else if (isCliffSide && y >= h - 2) {
              setB(x, y, z, rng() < 0.35 ? B.MOSSY_COBBLE : B.STONE);
            } else {
              if (y === h) setB(x, y, z, rng() < 0.24 ? B.MOSS : (rng() < 0.12 ? B.PODZOL : B.GRASS));
              else if (y >= h - 3) setB(x, y, z, B.DIRT);
              else setB(x, y, z, B.STONE);
            }
          }
          for (let y = h + 1; y <= WATER_LEVEL; y++) setB(x, y, z, B.WATER);
        }
      }

      // Dramatic Cliff Overhang & Glowing Crystal Centerpiece atop the Asymmetrical Summit
      for (let x = 70; x <= 77; x++) {
        for (let z = 51; z <= 55; z++) {
          for (let y = 13; y <= 19; y++) setB(x, y, z, B.AIR);
          for (let y = 20; y <= 24; y++) {
            if (z <= 54 || y >= 21) setB(x, y, z, (x + z) % 3 === 0 ? B.DEEPSLATE_BRICKS : B.STONE);
          }
        }
      }
      for (const [cx, cz, ch] of [[75, 44, 3], [79, 43, 4], [83, 45, 3], [73, 46, 2]] as [number, number, number][]) {
        const sy = heightMap[cz * WX + cx];
        if (sy >= 30) {
          for (let dy = 1; dy <= ch; dy++) setB(cx, sy + dy, cz, dy === ch ? B.GLOWSTONE : (cx % 2 === 0 ? B.EMERALD_BLOCK : B.CRYING_OBSIDIAN));
          cyanLightPositions.push([cx, sy + ch, cz]);
        }
      }

      // 3. Twin Mountain Waterfalls carved directly out of solid mountain cliffs -> Splash Pools -> River
      const carvePool = (cx: number, cz: number, rad: number, depth = 2) => {
        for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z++) {
          for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
            const d = Math.hypot(x - cx, z - cz);
            if (d <= rad) {
              const bedY = WATER_LEVEL - (d < rad * 0.55 ? depth : 1);
              for (let y = bedY; y <= WATER_LEVEL; y++) setB(x, y, z, y === bedY ? B.SAND : B.WATER);
              for (let y = WATER_LEVEL + 1; y <= WATER_LEVEL + 6; y++) setB(x, y, z, B.AIR);
            }
          }
        }
      };

      const buildMountainWaterfall = (
        xStart: number,
        width: number,
        startZ: number,
        tiers: { topY: number; botY: number; ledgeLen: number }[],
        poolRadius: number
      ) => {
        const xEnd = xStart + width - 1;
        // Solid mountain spring gorge & rock headwall behind the source
        const headY = tiers[0].topY;
        for (let sx = xStart - 3; sx <= xEnd + 3; sx++) {
          const shoulderDrop = sx < xStart || sx > xEnd ? Math.min(Math.abs(sx - xStart), Math.abs(sx - xEnd)) : 0;
          for (let sz = startZ - 4; sz <= startZ; sz++) {
            const targetH = shoulderDrop === 0 ? (sz < startZ - 2 ? headY + 2 : headY) : Math.max(WATER_LEVEL + 2, headY + 2 - shoulderDrop);
            for (let y = 1; y <= targetH; y++) {
              setB(sx, y, sz, y === targetH && sz >= startZ - 2 ? B.MOSSY_COBBLE : B.STONE);
            }
            if (shoulderDrop === 0 && sz >= startZ - 2) {
              setB(sx, headY, sz, B.WATER);
              for (let y = headY + 1; y <= headY + 6; y++) setB(sx, y, sz, B.AIR);
            }
          }
        }

        let cz = startZ + 1;
        for (let ti = 0; ti < tiers.length; ti++) {
          const tier = tiers[ti];
          // Carve solid granite cliff + rocky flanking walls behind the cascade at z = cz - 1
          for (let sx = xStart - 2; sx <= xEnd + 2; sx++) {
            const isBank = sx < xStart || sx > xEnd;
            const bankDrop = isBank ? (sx < xStart ? xStart - sx : sx - xEnd) : 0;
            const wallTop = isBank ? Math.max(tier.botY + 1, tier.topY + 1 - bankDrop * 2) : tier.topY;
            for (let y = 1; y <= wallTop; y++) {
              setB(sx, y, cz - 1, y === wallTop ? (isBank ? B.MOSSY_COBBLE : B.WATER) : B.STONE);
            }
            if (isBank) {
              for (let y = wallTop + 1; y <= wallTop + 4; y++) setB(sx, y, cz - 1, B.AIR);
            }
          }
          // Vertical waterfall sheets flush against the solid rock wall (cz - 1) down to tier.botY
          for (let wx = xStart; wx <= xEnd; wx++) {
            for (let y = tier.topY; y >= tier.botY; y--) {
              setB(wx, y, cz, B.WATERFALL);
              for (let az = cz + 1; az <= cz + 2; az++) {
                if (getB(wx, y, az) !== B.WATER) setB(wx, y, az, B.AIR);
              }
            }
            waterfallPositions.push([wx + 0.5, tier.botY + 0.5, cz + 0.45]);
          }
          // Solid stepped rock ledge + horizontal pool carrying water forward to the next cliff drop
          for (let lz = 0; lz < tier.ledgeLen; lz++) {
            const poolZ = cz + lz;
            for (let sx = xStart - 2; sx <= xEnd + 2; sx++) {
              const isBank = sx < xStart || sx > xEnd;
              const ledgeH = isBank ? tier.botY + 1 : tier.botY;
              for (let y = 1; y <= ledgeH - 1; y++) setB(sx, y, poolZ, B.STONE);
              if (isBank) {
                setB(sx, ledgeH, poolZ, B.MOSSY_COBBLE);
                for (let y = ledgeH + 1; y <= ledgeH + 4; y++) setB(sx, y, poolZ, B.AIR);
              } else {
                // Keep vertical waterfall at lz===0 touching water pool below/forward
                if (lz > 0) setB(sx, tier.botY, poolZ, B.WATER);
                for (let y = tier.botY + 1; y <= tier.topY + 2; y++) {
                  if (!(lz === 0 && y <= tier.topY)) setB(sx, y, poolZ, B.AIR);
                }
              }
            }
          }
          cz += tier.ledgeLen;
        }
        const poolCZ = cz + poolRadius - 0.8;
        carvePool(xStart + (width - 1) * 0.5, poolCZ, poolRadius, 2);
        return poolCZ;
      };

      const mainPoolZ = buildMountainWaterfall(
        67, 2, 50,
        [
          { topY: 29, botY: 22, ledgeLen: 2 },
          { topY: 22, botY: 15, ledgeLen: 2 },
          { topY: 15, botY: WATER_LEVEL, ledgeLen: 2 },
        ],
        5.8
      );
      const eastPoolZ = buildMountainWaterfall(
        109, 2, 52,
        [
          { topY: 25, botY: 16, ledgeLen: 2 },
          { topY: 16, botY: WATER_LEVEL, ledgeLen: 2 },
        ],
        4.6
      );
      // Tributary stream winding from East Peak splash pool into the central river
      for (let t = 0; t <= 44; t++) {
        const u = t / 44;
        const sx = 109.5 * (1 - u) + 69.5 * u;
        const sz = eastPoolZ + u * (74.0 - eastPoolZ) + Math.sin(u * Math.PI) * 3.5;
        for (let x = Math.floor(sx - 1.7); x <= Math.ceil(sx + 1.7); x++) {
          for (let z = Math.floor(sz - 1.7); z <= Math.ceil(sz + 1.7); z++) {
            if (Math.hypot(x - sx, z - sz) <= 1.75) {
              setB(x, WATER_LEVEL - 1, z, B.SAND);
              setB(x, WATER_LEVEL, z, B.WATER);
              for (let y = WATER_LEVEL + 1; y <= WATER_LEVEL + 4; y++) setB(x, y, z, B.AIR);
            }
          }
        }
      }

      for (let z = Math.floor(mainPoolZ); z <= 113; z++) {
        const rx = 67.5 + Math.sin((z - 68) * 0.18) * 3.8 + (z - 68) * 0.22;
        const rad = z > 102 ? 3.8 : 2.2;
        for (let x = Math.floor(rx - rad); x <= Math.ceil(rx + rad); x++) {
          if (Math.abs(x - rx) <= rad) {
            setB(x, WATER_LEVEL - 1, z, B.SAND);
            setB(x, WATER_LEVEL, z, B.WATER);
            for (let y = WATER_LEVEL + 1; y <= WATER_LEVEL + 5; y++) setB(x, y, z, B.AIR);
          }
        }
      }

      // 3b. Stepped Waterfall Cliff Ledges, Hanging Jungle Vines, Waterline Crystal Cave & Base Splash Boulders/Foam
      for (const [lx, ly, lz] of [[64, 15, 55], [65, 21, 53], [70, 17, 54], [71, 23, 52]]) {
        for (let dx = 0; dx <= 2; dx++) for (let dz = 0; dz <= 1; dz++) {
          for (let y = WATER_LEVEL + 1; y <= ly; y++) setB(lx + dx, y, lz + dz, y === ly ? B.MOSS : B.STONE);
          if (dz === 1) {
            const vLen = 2 + ((lx + dx) % 3);
            for (let v = 1; v <= vLen; v++) if (getB(lx + dx, ly - v, lz + 2) === B.AIR) setB(lx + dx, ly - v, lz + 2, B.VINE);
          }
        }
      }
      // Small glowing crystal cave mouth right near the waterline on the western cliff beside the waterfall
      for (let dy = 0; dy <= 3; dy++) for (let dz = 0; dz <= 3; dz++) for (let dx = 0; dx <= 3; dx++) {
        if (Math.hypot(dx - 1.5, dy - 1.2, dz - 1.5) <= 2.1) setB(61 + dx, WATER_LEVEL + 1 + dy, 54 + dz, B.AIR);
      }
      setB(62, WATER_LEVEL + 3, 54, B.EMERALD_BLOCK); setB(63, WATER_LEVEL + 2, 54, B.CRYING_OBSIDIAN);
      setB(61, WATER_LEVEL + 1, 56, B.GLOWSTONE); cyanLightPositions.push([62, WATER_LEVEL + 3, 54], [61, WATER_LEVEL + 1, 56]);
      // Dark boulders & churning white foam blocks framing the waterfall splash bases & ocean outlet
      for (const [bx, bz, bh] of [[65, 59, 2], [70, 60, 2], [66, 62, 1], [107, 58, 2], [112, 59, 2], [110, 62, 2], [71, 110, 2], [77, 111, 2]]) {
        for (let y = WATER_LEVEL; y <= WATER_LEVEL + bh; y++) setB(bx, y, bz, (bx + y) % 2 === 0 ? B.DEEPSLATE_BRICKS : B.COBBLESTONE);
      }
      for (const [fx, fz] of [[66, 59], [67, 60], [68, 60], [69, 59], [108, 58], [109, 59], [110, 59], [111, 58], [111, 59], [109, 60], [110, 60], [72, 110], [73, 111], [74, 112], [75, 111], [76, 110]]) {
        setB(fx, WATER_LEVEL, fz, B.SNOW);
      }
      waterfallPositions.push([109.5, 9.2, 59.5], [110.5, 9.2, 60.0], [74.5, 9.0, 111.5]);

      // 3c. Enterable Glowing Amethyst & Glowberry Cave right beside Main Waterfall Pool (x=76..86, z=56..67)
      for (const [cx, cy, cz, rx, ry, rz] of [
        [81, 11, 61, 4.2, 3.2, 4.4],
        [80, 11, 65, 3.2, 2.8, 3.0],
        [81, 11, 57, 3.0, 2.6, 2.8],
      ]) {
        for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
          for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
            for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
              if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0 && cy + dy >= WATER_LEVEL + 1) {
                setB(cx + dx, cy + dy, cz + dz, B.AIR);
              }
            }
          }
        }
      }
      // Cave stone archway + glowing underground spring + amethyst/emerald crystals + glowberries
      for (let x = 79; x <= 83; x++) for (let z = 58; z <= 62; z++) {
        setB(x, WATER_LEVEL - 1, z, B.SAND);
        setB(x, WATER_LEVEL, z, B.WATER);
      }
      for (const [ax, ay, az, mat] of [
        [78, 12, 58, B.CRYING_OBSIDIAN], [78, 13, 58, B.CRYING_OBSIDIAN],
        [84, 11, 59, B.CRYING_OBSIDIAN], [84, 12, 59, B.CRYING_OBSIDIAN],
        [80, 13, 55, B.EMERALD_BLOCK], [82, 12, 56, B.DIAMOND_ORE],
      ] as [number, number, number, number][]) {
        setB(ax, ay, az, mat);
        cyanLightPositions.push([ax, ay, az]);
      }
      for (const [gx, gz] of [[79, 60], [82, 61], [80, 64], [83, 63]]) {
        setB(gx, 13, gz, B.VINE);
        setB(gx, 12, gz, B.GLOWSTONE);
        lanternFlickerPositions.push([gx, 12, gz]);
      }
      setB(78, 9, 65, B.LANTERN); setB(83, 9, 65, B.LANTERN);
      lanternFlickerPositions.push([78, 9, 65], [83, 9, 65]);

      // Arched Wooden Forest Bridge crossing the River (x=64..75, z=88..90)
      for (let x = 64; x <= 75; x++) {
        const t = (x - 64) / 11;
        const arch = Math.round(Math.sin(t * Math.PI) * 1.5);
        const by = WATER_LEVEL + 2 + arch;
        for (let z = 88; z <= 90; z++) {
          setB(x, by, z, z === 89 ? B.OAK_PLANKS : B.OAK_LOG);
          for (let cy = by + 1; cy <= by + 4; cy++) setB(x, cy, z, B.AIR);
          if (z !== 89 && x % 2 === 0) {
            setB(x, by + 1, z, B.FENCE);
            if (x === 64 || x === 69 || x === 75) {
              setB(x, by + 2, z, B.LANTERN);
              lanternFlickerPositions.push([x, by + 2, z]);
            }
          }
        }
        if (x === 64 || x === 75) {
          for (let py = 5; py < by; py++) { setB(x, py, 88, B.OAK_LOG); setB(x, py, 90, B.OAK_LOG); }
        }
      }

      // 4. Wide Beach Harbor Pier anchored solidly to dry sand (z=104..123), crates/barrels, moored sailboat & Sea Stacks
      const dockY = WATER_LEVEL + 1;
      for (let z = 104; z <= 123; z++) {
        for (let x = 78; x <= 81; x++) {
          setB(x, dockY, z, B.OAK_PLANKS);
          setB(x, dockY + 1, z, B.AIR);
        }
      }
      for (const pz of [105, 108, 112, 115, 118, 121, 123]) {
        for (const px of [78, 81]) {
          for (let y = 2; y <= dockY; y++) setB(px, y, pz, B.OAK_LOG);
          if (pz === 112 || pz === 123) {
            setB(px, dockY + 1, pz, B.FENCE);
            setB(px, dockY + 2, pz, B.LANTERN);
            lanternFlickerPositions.push([px, dockY + 2, pz]);
          }
        }
      }
      // Pier Entrance Supply Crates, Barrels & Lanterneers
      setB(77, dockY, 111, B.SAND); setB(77, dockY + 1, 111, B.CHEST);
      setB(77, dockY, 112, B.OAK_PLANKS); setB(77, dockY + 1, 112, B.CRAFTING);
      setB(78, dockY + 1, 116, B.CHEST); setB(81, dockY + 1, 120, B.CHEST);
      setB(82, dockY, 111, B.SAND); setB(82, dockY + 1, 111, B.OAK_PLANKS); setB(82, dockY + 2, 111, B.LANTERN);
      lanternFlickerPositions.push([82, dockY + 2, 111]);

      // Narrow walkable wooden walkway connecting the pier (x=81) across the water onto the sandy beach (x=86..88, z=107..108)
      for (let x = 82; x <= 85; x++) {
        for (let z = 107; z <= 108; z++) {
          setB(x, dockY, z, B.OAK_PLANKS);
          setB(x, dockY + 1, z, B.AIR);
          setB(x, dockY + 2, z, B.AIR);
        }
      }
      for (const px of [83, 85]) {
        for (const pz of [107, 108]) {
          for (let y = 2; y <= dockY; y++) setB(px, y, pz, B.OAK_LOG);
        }
      }
      for (let x = 86; x <= 88; x++) {
        for (let z = 107; z <= 108; z++) {
          for (let y = WATER_LEVEL - 1; y <= dockY; y++) setB(x, y, z, B.SAND);
          setB(x, dockY + 1, z, B.AIR);
          setB(x, dockY + 2, z, B.AIR);
        }
      }

      // Beach Campfire by the Pier + Second Beach Campfire on Right Eastern Shore
      setB(86, dockY, 109, B.SAND);
      setB(86, dockY + 1, 109, B.CAMPFIRE); campfirePositions.push([86, dockY + 1, 109]);
      setB(84, dockY + 1, 109, B.OAK_LOG); setB(86, dockY + 1, 111, B.OAK_LOG);
      setB(103, dockY, 106, B.SAND);
      setB(103, dockY + 1, 106, B.CAMPFIRE); campfirePositions.push([103, dockY + 1, 106]);
      setB(101, dockY + 1, 106, B.OAK_LOG); setB(104, dockY + 1, 107, B.CHEST);

      // Driftwood Logs & Jagged Coastal Sea Stacks breaking up the sandy shoreline
      for (const [dx, dz] of [[54, 112], [55, 112], [68, 114], [104, 108], [105, 108], [44, 109]]) {
        const top = heightMap[dz * WX + dx];
        if (top >= WATER_LEVEL && top <= WATER_LEVEL + 2) setB(dx, top + 1, dz, B.OAK_LOG);
      }
      // Left Beach Edge Breakup: grey coastal boulders & tall reeds/sugar cane patches along diagonal shoreline
      for (const [rx, rz, rr] of [[36, 98, 1.4], [43, 104, 1.3], [51, 108, 1.2]]) {
        const top = heightMap[rz * WX + rx];
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
          if (Math.hypot(dx, dz) <= rr) {
            const bh = dx === 0 && dz === 0 ? 2 : 1;
            for (let y = Math.max(WATER_LEVEL, top); y <= Math.max(WATER_LEVEL, top) + bh; y++) {
              setB(rx + dx, y, rz + dz, (rx + dx + y) % 2 === 0 ? B.COBBLESTONE : B.STONE);
            }
          }
        }
      }
      for (const [cx, cz] of [[38, 96], [39, 97], [46, 102], [47, 103], [53, 106], [54, 107]]) {
        const top = heightMap[cz * WX + cx];
        if (top >= WATER_LEVEL) {
          const ch = 2 + ((cx + cz) % 2);
          for (let y = 1; y <= ch; y++) if (getB(cx, top + y, cz) === B.AIR) setB(cx, top + y, cz, (cx + y) % 3 === 0 ? B.REEDS : B.SUGAR_CANE);
        }
      }
      for (const [sx, sz, sh, sr] of [
        [48, 121, 5, 1.8], [57, 117, 3, 1.3], [105, 116, 4, 1.6], [116, 111, 5, 1.9], [36, 107, 4, 1.5],
      ]) {
        for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dz);
          if (d <= sr) {
            const topY = Math.round(WATER_LEVEL + sh * (1 - d / (sr + 0.5)));
            for (let y = 3; y <= topY; y++) {
              setB(sx + dx, y, sz + dz, y === topY && rng() < 0.45 ? B.MOSSY_COBBLE : ((sx + dx + y) % 4 === 0 ? B.COBBLESTONE : B.STONE));
            }
          }
        }
      }
      // Mini Voxel Sea-Stack Lighthouse on left coastal outcrop (48, 121)
      for (let y = 13; y <= 17; y++) {
        setB(48, y, 121, y % 2 === 0 ? B.ROYAL_BANNER : B.SNOW);
      }
      setB(48, 18, 121, B.GLOWSTONE);
      setB(48, 19, 121, B.DEEPSLATE_BRICKS);
      lanternFlickerPositions.push([48, 18, 121]);
      // Sunken Harbour Ruin Arches underwater in outer southern Coral Atoll
      for (const [rx, rz] of [[60, 124], [98, 123]]) {
        for (let y = 4; y <= 7; y++) {
          setB(rx - 2, y, rz, B.MOSSY_COBBLE);
          setB(rx + 2, y, rz, B.STONE_BRICKS);
        }
        for (let ax = rx - 2; ax <= rx + 2; ax++) setB(ax, 7, rz, ax % 2 === 0 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
        setB(rx, 5, rz + 1, B.SEA_PICKLE);
        cyanLightPositions.push([rx, 5, rz + 1]);
      }

      // 5. Landmarks Integrated Naturally Across the Widened Island
      // 5a. PRIZES: Expanded Cobblestone Plaza + Stone Lanterns + Explorer Pavilion (x=73..87, z=77..87, y=12)
      const campY = 12;
      for (let z = 77; z <= 87; z++) {
        for (let x = 73; x <= 87; x++) {
          const inCore = x >= 76 && x <= 84 && z >= 79 && z <= 85;
          const plazaTile = (x + z) % 3 === 0 ? B.MOSSY_COBBLE : ((x + z) % 2 === 0 ? B.STONE_BRICKS : B.COBBLESTONE);
          for (let y = 8; y < campY; y++) setB(x, y, z, y === campY - 1 ? plazaTile : B.DIRT);
          for (let y = campY; y <= campY + (inCore ? 6 : 4); y++) setB(x, y, z, B.AIR);
        }
      }
      for (const [lx, lz] of [[73, 77], [87, 77], [73, 87], [87, 87]]) {
        setB(lx, campY, lz, B.STONE_BRICKS);
        setB(lx, campY + 1, lz, B.FENCE);
        setB(lx, campY + 2, lz, B.LANTERN);
        lanternFlickerPositions.push([lx, campY + 2, lz]);
      }
      for (const [px, pz] of [[77, 80], [83, 80], [77, 84], [83, 84]]) {
        for (let y = campY; y <= campY + 3; y++) setB(px, y, pz, B.OAK_LOG);
      }
      for (let x = 77; x <= 83; x++) for (let z = 80; z <= 84; z++) setB(x, campY + 4, z, (x + z) % 2 === 0 ? B.OAK_PLANKS : B.ROYAL_BANNER);
      setB(78, campY, 81, B.CHEST); setB(79, campY, 81, B.CHEST);
      setB(82, campY, 81, B.CRAFTING); setB(82, campY, 82, B.FURNACE); lanternFlickerPositions.push([82, campY, 82]);
      setB(80, campY, 83, B.CAMPFIRE); campfirePositions.push([80, campY, 83]);
      setB(76, campY + 1, 85, B.LANTERN); lanternFlickerPositions.push([76, campY + 1, 85]);
      setB(84, campY + 1, 85, B.LANTERN); lanternFlickerPositions.push([84, campY + 1, 85]);
      setB(79, campY + 2, 79, B.ROYAL_BANNER); setB(81, campY + 2, 79, B.ROYAL_BANNER);

      // 5b. SCHEDULE: Mountain Cliff Watchtower on West Spur (x=43..45, z=56..58)
      const twBaseY = 23;
      for (let x = 43; x <= 45; x++) {
        for (let z = 56; z <= 58; z++) {
          for (let y = 10; y <= twBaseY; y++) setB(x, y, z, (x + y + z) % 4 === 0 ? B.DEEPSLATE_BRICKS : B.STONE_BRICKS);
          for (let y = twBaseY + 1; y <= twBaseY + 9; y++) setB(x, y, z, B.AIR);
        }
      }
      for (let y = twBaseY + 1; y <= twBaseY + 5; y++) {
        setB(43, y, 56, B.OAK_LOG); setB(45, y, 56, B.OAK_LOG);
        setB(43, y, 58, B.OAK_LOG); setB(45, y, 58, B.OAK_LOG);
      }
      for (let x = 43; x <= 45; x++) for (let z = 56; z <= 58; z++) { setB(x, twBaseY + 4, z, B.STONE_BRICKS); setB(x, twBaseY + 7, z, B.DEEPSLATE_BRICKS); }
      setB(44, twBaseY + 5, 56, B.FENCE); setB(44, twBaseY + 5, 58, B.FENCE);
      setB(43, twBaseY + 5, 57, B.FENCE); setB(45, twBaseY + 5, 57, B.FENCE);
      setB(44, twBaseY + 5, 57, B.GLOWSTONE); setB(44, twBaseY + 6, 57, B.GLOWSTONE);
      lanternFlickerPositions.push([44, twBaseY + 5, 57], [44, twBaseY + 6, 57]);
      setB(43, twBaseY + 6, 56, B.LANTERN); setB(45, twBaseY + 6, 58, B.LANTERN);
      setB(44, twBaseY + 8, 57, B.GOLD_BLOCK);

      // 5c. TRACKS: Mossy Ruined Nether Portal Shrine in Western Glade (x=43..48, z=81..84)
      const rpY = 12;
      for (let x = 43; x <= 48; x++) {
        for (let z = 81; z <= 84; z++) {
          for (let y = 7; y < rpY; y++) setB(x, y, z, rng() < 0.35 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
          for (let y = rpY; y <= rpY + 6; y++) setB(x, y, z, B.AIR);
        }
      }
      setB(43, rpY, 82, B.GOLD_BLOCK);
      for (let x = 44; x <= 47; x++) setB(x, rpY, 82, x === 45 ? B.CRYING_OBSIDIAN : B.OBSIDIAN);
      for (let y = rpY + 1; y <= rpY + 4; y++) {
        setB(44, y, 82, y === rpY + 3 ? B.CRYING_OBSIDIAN : B.OBSIDIAN);
        if (y <= rpY + 3) setB(47, y, 82, B.OBSIDIAN);
      }
      setB(44, rpY + 4, 82, B.CRYING_OBSIDIAN); setB(45, rpY + 4, 82, B.OBSIDIAN); setB(46, rpY + 4, 82, B.CRYING_OBSIDIAN);
      for (let x = 45; x <= 46; x++) for (let y = rpY + 1; y <= rpY + 3; y++) { setB(x, y, 82, B.NETHER_PORTAL); portalPositions.push([x, y, 82]); }
      setB(44, rpY, 84, B.LANTERN); setB(47, rpY, 84, B.LANTERN); lanternFlickerPositions.push([44, rpY, 84], [47, rpY, 84]);
      // Crying Obsidian Spikes framing the Obsidian Arch
      for (const [ox, oz, oh] of [[42, 81, 2], [49, 82, 3], [43, 85, 2]]) {
        for (let y = rpY; y < rpY + oh; y++) setB(ox, y, oz, y === rpY + oh - 1 ? B.CRYING_OBSIDIAN : B.OBSIDIAN);
        cyanLightPositions.push([ox, rpY + oh - 1, oz]);
      }

      // 5d. RULES: Sunlit Woodland Farm Meadow (x=99..104, z=80..85)
      const fmY = 12;
      for (let z = 80; z <= 85; z++) {
        for (let x = 99; x <= 104; x++) {
          for (let y = 8; y < fmY; y++) setB(x, y, z, y === fmY - 1 ? B.GRASS : B.DIRT);
          for (let y = fmY; y <= fmY + 4; y++) setB(x, y, z, B.AIR);
        }
      }
      for (let x = 99; x <= 104; x++) { if (x !== 101) setB(x, fmY, 80, B.FENCE); setB(x, fmY, 85, B.FENCE); }
      for (let z = 81; z <= 84; z++) { setB(99, fmY, z, B.FENCE); if (z !== 82) setB(104, fmY, z, B.FENCE); }
      for (let x = 100; x <= 103; x++) {
        setB(x, fmY - 1, 82, B.WATER);
        setB(x, fmY - 1, 81, B.FARMLAND); setB(x, fmY, 81, B.WHEAT);
        setB(x, fmY - 1, 83, B.FARMLAND); setB(x, fmY, 83, B.WHEAT);
      }
      setB(100, fmY, 84, B.MELON); setB(101, fmY, 84, B.MELON);
      setB(103, fmY, 84, B.HAY_BALE); setB(103, fmY + 1, 84, B.HAY_BALE);
      setB(102, fmY, 84, B.FENCE); setB(102, fmY + 1, 84, B.OAK_PLANKS); setB(102, fmY + 2, 84, B.PUMPKIN);
      setB(99, fmY, 80, B.CRAFTING); setB(104, fmY + 1, 80, B.LANTERN); lanternFlickerPositions.push([104, fmY + 1, 80]);

      // 5e. SPONSORS: Mystical Warped & Crystal Sea Cave Biome on Eastern Shore (x=104..120, z=86..102)
      for (let z = 86; z <= 102; z++) {
        for (let x = 104; x <= 120; x++) {
          const d = Math.hypot(x - 112, z - 94);
          if (d <= 8.5) {
            for (let y = WY - 6; y > WATER_LEVEL; y--) {
              const gb = getB(x, y, z);
              if (gb === B.GRASS || gb === B.MOSS || gb === B.PODZOL) {
                setB(x, y, z, (x + z) % 3 === 0 ? B.DEEPSLATE_BRICKS : B.MOSSY_COBBLE);
                break;
              }
            }
          }
        }
      }
      for (const [cx, cy, cz, rad] of [[111, 11, 95, 2.3], [113, 11, 95, 2.2], [114, 10, 96, 2.2]]) {
        for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy * 1.15, dz) <= rad && cy + dy >= WATER_LEVEL + 1) setB(cx + dx, cy + dy, cz + dz, B.AIR);
        }
      }
      for (const [ox, oy, oz, ore] of [[111, 13, 93, B.DIAMOND_ORE], [113, 12, 93, B.GOLD_ORE], [112, 10, 93, B.IRON_ORE]] as [number, number, number, number][]) {
        if (isSolid(getB(ox, oy, oz))) setB(ox, oy, oz, ore);
      }
      setB(111, 10, 94, B.TORCH); setB(113, 10, 94, B.TORCH); torchPositions.push([111, 10, 94], [113, 10, 94]);
      // Towering Purple & Cyan Crystal Spires framing Sponsors Cave + Rooted Boulders & Glowing Crystal Trail
      for (const [sx, sz, sh, cMat] of [
        [106, 94, 4, B.CRYING_OBSIDIAN], [108, 99, 3, B.EMERALD_BLOCK],
        [117, 92, 4, B.CRYING_OBSIDIAN], [116, 98, 3, B.DIAMOND_ORE],
      ] as [number, number, number, number][]) {
        const base = heightMap[sz * WX + sx];
        if (base >= WATER_LEVEL) {
          for (let y = base + 1; y <= base + sh; y++) setB(sx, y, sz, y === base + sh ? B.GLOWSTONE : cMat);
          cyanLightPositions.push([sx, base + sh, sz]);
          // Scattered dark deepslate/cobble boulders rooting the spire into the hillside
          for (const [bx, bz] of [[sx - 1, sz], [sx + 1, sz + 1], [sx, sz - 1]]) {
            const bTop = heightMap[bz * WX + bx];
            if (bTop >= WATER_LEVEL) setB(bx, bTop + 1, bz, (bx + bz) % 2 === 0 ? B.DEEPSLATE_BRICKS : B.MOSSY_COBBLE);
          }
        }
      }
      // Glowing cyan/amethyst crystal trail linking the eastern monolith directly into Sponsors Cave
      for (const [tx, tz, gem] of [
        [116, 93, B.CRYING_OBSIDIAN], [115, 93, B.MOSSY_COBBLE],
        [114, 94, B.EMERALD_BLOCK],   [113, 94, B.DIAMOND_ORE],
      ] as [number, number, number][]) {
        const ty = heightMap[tz * WX + tx];
        if (ty >= WATER_LEVEL) {
          setB(tx, ty + 1, tz, gem);
          cyanLightPositions.push([tx, ty + 1, tz]);
        }
      }

      // Stepping-Stone Trails connecting ALL 5 Landmarks + Signposts at Trail Forks + Watchtower Cobblestone Stairs
      const pavePath = (x0: number, z0: number, x1: number, z1: number) => {
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
        for (let i = 0; i <= steps; i++) {
          const t = i / Math.max(1, steps);
          const px = Math.round(x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * 1.4);
          const pz = Math.round(z0 + (z1 - z0) * t);
          for (let dx = 0; dx <= 1; dx++) {
            for (let y = WY - 6; y > WATER_LEVEL; y--) {
              const b = getB(px + dx, y, pz);
              if (b === B.GRASS || b === B.MOSS || b === B.PODZOL || b === B.SAND || b === B.DEEPSLATE_BRICKS || b === B.MOSSY_COBBLE) {
                setB(px + dx, y, pz, (px + pz + dx) % 3 === 0 ? B.MOSSY_COBBLE : B.COBBLESTONE);
                break;
              }
            }
          }
        }
      };
      pavePath(79, 111, 80, 88); // Pier -> Prizes Plaza
      pavePath(73, 84, 64, 89);  // Prizes Plaza -> Arched Bridge
      pavePath(63, 89, 49, 84);  // Arched Bridge -> Tracks Portal
      pavePath(87, 83, 99, 83);  // Prizes Plaza -> Rules Farm
      pavePath(104, 84, 110, 94);// Rules Farm -> Sponsors Mystical Cave
      // Ascending Stone Stairs climbing from Tracks up to Schedule Watchtower
      for (let i = 0; i <= 22; i++) {
        const u = i / 22;
        const sx = Math.round(46 - u * 1.5);
        const sz = Math.round(80 - u * 21);
        const sy = Math.round(12 + u * 11);
        for (let dx = 0; dx <= 1; dx++) {
          setB(sx + dx, sy, sz, i % 3 === 0 ? B.MOSSY_COBBLE : B.STONE_BRICKS);
          for (let ay = sy + 1; ay <= sy + 4; ay++) setB(sx + dx, ay, sz, B.AIR);
          for (let py = sy - 1; py >= sy - 5 && !isSolid(getB(sx + dx, py, sz)); py--) setB(sx + dx, py, sz, B.COBBLESTONE);
        }
      }
      // Wooden Trail Fork Signposts with Torches
      for (const [fx, fz] of [[77, 96], [62, 87], [92, 85]]) {
        const fy = heightMap[fz * WX + fx];
        if (fy >= WATER_LEVEL + 1) {
          setB(fx, fy + 1, fz, B.FENCE);
          setB(fx, fy + 2, fz, B.OAK_PLANKS);
          setB(fx, fy + 3, fz, B.TORCH);
          torchPositions.push([fx, fy + 3, fz]);
        }
      }
      // Alpine Rope & Plank Ridge Trail from Watchtower Spur (45, 57) up to Summit Overlook Balcony (78..82, 51..53)
      for (let i = 0; i <= 34; i++) {
        const u = i / 34;
        const sx = Math.round(46 + u * 34);
        const sz = Math.round(57 - u * 6 + Math.sin(u * Math.PI) * 1.5);
        const sy = Math.round(23 + u * 7);
        for (let zOff = 0; zOff <= 1; zOff++) {
          setB(sx, sy, sz + zOff, B.OAK_PLANKS);
          for (let ay = sy + 1; ay <= sy + 4; ay++) setB(sx, ay, sz + zOff, B.AIR);
          if (sy > 24 && i % 4 === 0 && zOff === 0) {
            setB(sx, sy + 1, sz, B.FENCE);
            if (i % 8 === 0) { setB(sx, sy + 2, sz, B.LANTERN); lanternFlickerPositions.push([sx, sy + 2, sz]); }
          }
          for (let py = sy - 1; py >= sy - 5 && !isSolid(getB(sx, py, sz + zOff)); py--) {
            setB(sx, py, sz + zOff, i % 3 === 0 ? B.STONE_BRICKS : B.OAK_LOG);
          }
        }
      }
      // Summit Overlook Balcony directly facing floating HACKTONIX crest
      for (let x = 78; x <= 83; x++) {
        for (let z = 50; z <= 52; z++) {
          setB(x, 30, z, B.DEEPSLATE_BRICKS);
          for (let ay = 31; ay <= 35; ay++) setB(x, ay, z, B.AIR);
        }
      }
      setB(78, 31, 50, B.LANTERN); setB(83, 31, 50, B.LANTERN);
      lanternFlickerPositions.push([78, 31, 50], [83, 31, 50]);

      // 5f. Mossy Boulders & Natural Rock Outcrops around Lagoon, Cherry Grove & Headlands
      for (const [bx, bz, rad] of [
        [61, 63, 1.6], [74, 62, 1.5], [105, 62, 1.4],
        [45, 110, 1.5], [111, 106, 1.5], [35, 78, 1.3],
      ]) {
        const bTop = heightMap[bz * WX + bx];
        if (bTop >= WATER_LEVEL) {
          for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
            const d = Math.hypot(dx, dz);
            if (d <= rad) {
              const colH = d < 0.6 ? 2 : 1;
              for (let y = bTop + 1; y <= bTop + colH; y++) {
                if (getB(bx + dx, y, bz + dz) === B.AIR) setB(bx + dx, y, bz + dz, (bx + dx + bz + dz) % 2 === 0 ? B.MOSSY_COBBLE : B.COBBLESTONE);
              }
            }
          }
        }
      }

      // 6. EXPANSIVE DENSE FOREST + 4 MICRO-BIOMES (Cherry, Golden Autumn, Warped, Alpine Spruces)
      function placeTree(tx: number, tz: number, type: "oak" | "birch" | "ancient" | "palm" | "pine" | "cherry" | "autumn" | "warped" = "oak") {
        let topY = -1;
        for (let y = WY - 8; y > WATER_LEVEL; y--) {
          const b = getB(tx, y, tz);
          if (b === B.GRASS || b === B.MOSS || b === B.PODZOL || b === B.DEEPSLATE_BRICKS || b === B.MOSSY_COBBLE || (type === "palm" && b === B.SAND)) { topY = y; break; }
        }
        if (topY < 0) return;

        const logId = type === "birch" ? B.BIRCH_LOG : ((type === "cherry" || type === "warped") ? B.CHERRY_LOG : B.OAK_LOG);
        const trunkH = type === "ancient" ? 6 + Math.floor(rng() * 2) : (type === "cherry" || type === "autumn" ? 5 + Math.floor(rng() * 2) : (type === "pine" ? 7 + Math.floor(rng() * 4) : (type === "palm" ? 5 : 4 + Math.floor(rng() * 2))));

        for (let y = 1; y <= trunkH + 2; y++) {
          if (getB(tx, topY + y, tz) !== B.AIR) return;
        }
        setB(tx, topY, tz, B.DIRT);
        if (type === "ancient" || type === "pine") {
          for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dz) <= 2.2 && getB(tx + dx, topY, tz + dz) === B.GRASS && rng() < 0.72) setB(tx + dx, topY, tz + dz, B.PODZOL);
          }
        }
        let curX = tx, curZ = tz;
        for (let y = 1; y <= trunkH; y++) {
          if (type === "palm" && y > 2 && y % 2 === 0) curX += tx < 80 ? -1 : 1;
          if ((type === "cherry" || type === "warped") && y === 3) curX += rng() < 0.5 ? 1 : -1;
          setB(curX, topY + y, curZ, logId);
        }

        if (type === "pine") {
          const layers = trunkH - 1;
          for (let dy = 0; dy <= layers; dy++) {
            const ly = topY + 2 + dy;
            const r = dy <= 1 ? 2 : (dy <= layers - 2 ? 1 : 0);
            for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
              if (dx === 0 && dz === 0 && dy < layers - 1) continue;
              if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
              if (dy % 2 === 1 && Math.abs(dx) === r && Math.abs(dz) === r && r > 0) continue;
              if (getB(curX + dx, ly, curZ + dz) === B.AIR) setB(curX + dx, ly, curZ + dz, B.PINE_LEAVES);
            }
          }
          setB(curX, topY + trunkH + 1, curZ, B.PINE_LEAVES);
          setB(curX, topY + trunkH + 2, curZ, B.PINE_LEAVES);
          return;
        }

        const crownStart = topY + trunkH - (type === "palm" ? 1 : 2);
        const maxDy = type === "palm" ? 1 : (type === "ancient" || type === "cherry" ? 4 : 3);
        for (let dy = 0; dy <= maxDy; dy++) {
          const ly = crownStart + dy;
          const r = type === "palm" ? (dy === 0 ? 3 : 1) : ((type === "ancient" || type === "cherry") ? (dy <= 2 ? 3 : 2) : (dy <= 1 ? 2 : 1));
          for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
              if (dx === 0 && dz === 0 && dy < maxDy) continue;
              if (type === "palm" && dy === 0 && Math.abs(dx) > 0 && Math.abs(dz) > 0 && Math.abs(dx) + Math.abs(dz) > 2) continue;
              const isCorner = Math.abs(dx) === r && Math.abs(dz) === r;
              if (isCorner && (dy === maxDy || rng() < 0.52)) continue;
              const cx = curX + dx, cz = curZ + dz;
              if (getB(cx, ly, cz) === B.AIR) {
                const leaf = type === "birch" ? B.BIRCH_LEAVES
                  : type === "cherry" ? B.CHERRY_LEAVES
                  : type === "autumn" ? B.AUTUMN_LEAVES
                  : type === "warped" ? B.WARPED_LEAVES
                  : (type === "ancient" && rng() < 0.34 ? B.AZALEA_LEAVES : B.OAK_LEAVES);
                setB(cx, ly, cz, leaf);
                if (dy === 0 && (type === "ancient" || type === "oak" || type === "cherry" || type === "warped") && (Math.abs(dx) === r || Math.abs(dz) === r) && rng() < 0.25) {
                  const vLen = 1 + Math.floor(rng() * 3);
                  for (let v = 1; v <= vLen; v++) {
                    if (getB(cx, ly - v, cz) === B.AIR && ly - v > WATER_LEVEL + 1) setB(cx, ly - v, cz, B.VINE);
                    else break;
                  }
                }
              }
            }
          }
        }
        const topLeaf = type === "birch" ? B.BIRCH_LEAVES : (type === "cherry" ? B.CHERRY_LEAVES : (type === "autumn" ? B.AUTUMN_LEAVES : (type === "warped" ? B.WARPED_LEAVES : B.OAK_LEAVES)));
        setB(curX, crownStart + maxDy, curZ, topLeaf);
        if (type === "cherry") cherryPetalPositions.push([curX + 0.5, crownStart + 1.0, curZ + 0.5]);
      }

      // Beachfront Coconut Palms (Zone 1)
      for (const [px, pz] of [[42, 108], [56, 109], [72, 108], [92, 107], [106, 104], [34, 96], [122, 90], [116, 101], [40, 101], [62, 106], [98, 102]]) {
        placeTree(px, pz, "palm");
      }

      // Tracks (Left): Expanded Western Cherry Blossom Grove (framing portal without blocking front sightline)
      for (const [cx, cz] of [[32, 74], [38, 80], [34, 88], [41, 70], [49, 73], [29, 82], [39, 91], [51, 90], [36, 84], [51, 79]]) {
        placeTree(cx, cz, "cherry");
      }

      // Prizes (Center): Golden/Autumn-Leaf Shrine Trees
      for (const [ax, az] of [[72, 76], [88, 76], [72, 89], [89, 89]]) {
        placeTree(ax, az, "autumn");
      }

      // Sponsors (Right): Mystical Warped-Foliage Trees
      for (const [wx, wz] of [[107, 89], [117, 90], [115, 100], [106, 99]]) {
        placeTree(wx, wz, "warped");
      }

      // Clear front sightline window in front of Tracks Ruined Nether Portal so purple glow reads clearly on load
      for (let x = 43; x <= 48; x++) {
        for (let z = 83; z <= 88; z++) {
          for (let y = 12; y <= 19; y++) {
            const b = getB(x, y, z);
            if (b === B.CHERRY_LEAVES || b === B.OAK_LEAVES || b === B.BIRCH_LEAVES) setB(x, y, z, B.AIR);
          }
        }
      }

      // Expansive Dense Forest Belt (Zone 2)
      const forestTrees: [number, number, "oak" | "birch" | "ancient"][] = [
        [54, 68, "birch"], [56, 95, "oak"], [72, 97, "birch"], [90, 96, "ancient"],
        [94, 88, "oak"], [92, 74, "birch"], [108, 70, "ancient"], [116, 82, "oak"],
        [118, 69, "birch"], [51, 66, "ancient"], [74, 72, "oak"], [86, 70, "birch"],
        [60, 78, "birch"], [88, 80, "oak"], [73, 91, "ancient"], [102, 92, "birch"],
        [106, 63, "oak"], [82, 99, "oak"], [50, 99, "oak"], [60, 86, "birch"],
        [96, 73, "ancient"], [112, 76, "birch"], [124, 76, "oak"], [66, 100, "oak"],
        [94, 99, "birch"], [59, 63, "oak"], [104, 77, "ancient"], [120, 86, "oak"],
      ];
      for (const [tx, tz, kind] of forestTrees) placeTree(tx, tz, kind);

      // Mountain Foothills & 360° Backside Alpine Pines (Zone 3 Front + Back continuity!)
      const alpinePines: [number, number][] = [
        [32, 60], [50, 58], [60, 62], [75, 62], [90, 60], [105, 60], [120, 62], [126, 66],
        [38, 36], [48, 32], [58, 28], [68, 26], [80, 25], [92, 26], [102, 28], [112, 32], [121, 37],
        [30, 44], [54, 36], [104, 36], [126, 46], [64, 31], [96, 31], [42, 42], [118, 42],
      ];
      for (const [px, pz] of alpinePines) placeTree(px, pz, "pine");

      // 7. Dense Forest Floor: Fallen Pink Petals, Bamboo near Tracks, Ferns, Flowers, Water-Edge Firefly Anchors & Coral Atoll
      for (const [bx, bz] of [[40, 84], [42, 86], [49, 79], [93, 70], [95, 72], [92, 74], [58, 71], [57, 73]]) {
        const bTop = heightMap[bz * WX + bx];
        if (bTop > WATER_LEVEL) {
          const bh = 3 + Math.floor(rng() * 3);
          for (let i = 1; i <= bh; i++) if (getB(bx, bTop + i, bz) === B.AIR) setB(bx, bTop + i, bz, B.BAMBOO);
        }
      }

      for (let z = 3; z < WZ - 3; z++) {
        for (let x = 3; x < WX - 3; x++) {
          let topY = 0;
          for (let y = WY - 5; y >= 1; y--) {
            if (getB(x, y, z) !== B.AIR && getB(x, y, z) !== B.WATER) { topY = y; break; }
          }
          const topBlock = getB(x, topY, z);

          if ((topBlock === B.SAND || topBlock === B.GRASS || topBlock === B.MOSS) && topY === WATER_LEVEL + 1 && getB(x, topY + 1, z) === B.AIR) {
            const adjWater =
              getB(x + 1, WATER_LEVEL, z) === B.WATER ||
              getB(x - 1, WATER_LEVEL, z) === B.WATER ||
              getB(x, WATER_LEVEL, z + 1) === B.WATER ||
              getB(x, WATER_LEVEL, z - 1) === B.WATER;
            if (adjWater && rng() < 0.08 && waterFireflyPositions.length < 18) waterFireflyPositions.push([x + 0.5, WATER_LEVEL + 1.4, z + 0.5]);
            if (adjWater && rng() < 0.16) {
              if (rng() < 0.65) setB(x, topY + 1, z, B.REEDS);
              else {
                const caneH = 2 + Math.floor(rng() * 2);
                for (let c = 1; c <= caneH; c++) setB(x, topY + c, z, B.SUGAR_CANE);
              }
              continue;
            }
          }

          if ((topBlock === B.GRASS || topBlock === B.MOSS || topBlock === B.PODZOL) && getB(x, topY + 1, z) === B.AIR) {
            const inCherryZone = x >= 28 && x <= 54 && z >= 68 && z <= 95;
            const r = rng();
            if (inCherryZone && r < 0.15) setB(x, topY + 1, z, B.PINK_PETALS);
            else if (r < 0.16) setB(x, topY + 1, z, B.TALL_GRASS);
            else if (r < 0.25) setB(x, topY + 1, z, B.FERN);
            else if (r < 0.272) setB(x, topY + 1, z, B.AZALEA_LEAVES);
            else if (r < 0.285) setB(x, topY + 1, z, B.MOSS);
            else if (r < 0.305) {
              setB(x, topY + 1, z, B.BLUE_ORCHID);
              if (Math.hypot(x - 68, z - 70) < 16 || Math.hypot(x - 100, z - 66) < 12) cyanLightPositions.push([x, topY + 1, z]);
              flowerPositions.push([x + 0.5, topY + 1.5, z + 0.5]);
            } else if (r < 0.322) { setB(x, topY + 1, z, B.POPPY); flowerPositions.push([x + 0.5, topY + 1.5, z + 0.5]); }
            else if (r < 0.338) { setB(x, topY + 1, z, B.DANDELION); flowerPositions.push([x + 0.5, topY + 1.5, z + 0.5]); }
          }

          if ((topBlock === B.SAND || topBlock === B.GRAVEL || topBlock === B.CLAY) && topY <= WATER_LEVEL - 1) {
            const inLagoon = Math.hypot(x - 68.0, z - 64) < 8 || Math.hypot(x - 109.5, z - 62) < 5.5;
            if (inLagoon && topY <= WATER_LEVEL - 1 && getB(x, WATER_LEVEL + 1, z) === B.AIR && rng() < 0.22) {
              setB(x, WATER_LEVEL + 1, z, rng() < 0.32 ? B.LOTUS : B.LILY_PAD);
            } else if (topY <= WATER_LEVEL - 2) {
              const inReef = (x >= 84 && x <= 114 && z >= 108 && z <= 132) || (x >= 44 && x <= 74 && z >= 108 && z <= 132);
              if (inReef && rng() < 0.26) {
                const corals = [B.CORAL_PINK, B.CORAL_BLUE, B.CORAL_ORANGE];
                const coral = corals[Math.floor(rng() * corals.length)];
                setB(x, topY + 1, z, coral);
                if (topY + 2 <= WATER_LEVEL - 1 && rng() < 0.45) setB(x, topY + 2, z, coral);
                else if (topY + 2 <= WATER_LEVEL - 1 && rng() < 0.44) {
                  setB(x, topY + 2, z, B.SEA_PICKLE);
                  cyanLightPositions.push([x, topY + 2, z]);
                }
              } else if (rng() < 0.045) {
                const kelpH = Math.min(WATER_LEVEL - topY - 1, 1 + Math.floor(rng() * 3));
                for (let k = 1; k <= kelpH; k++) if (getB(x, topY + k, z) === B.WATER) setB(x, topY + k, z, B.KELP);
              }
            }
          }
        }
      }

      // 9. Propagate Minecraft Blocklight (BFS 0..15)
      const queue: number[] = [];
      for (const [lx, ly, lz] of torchPositions) {
        if (inBounds(lx, ly, lz)) {
          blockLight[idx(lx, ly, lz)] = 14;
          queue.push(lx, ly, lz);
        }
      }
      for (const [lx, ly, lz] of campfirePositions) {
        if (inBounds(lx, ly, lz)) {
          blockLight[idx(lx, ly, lz)] = 15;
          queue.push(lx, ly, lz);
        }
      }
      for (const [lx, ly, lz] of lanternFlickerPositions) {
        if (inBounds(lx, ly, lz)) {
          blockLight[idx(lx, ly, lz)] = 15;
          queue.push(lx, ly, lz);
        }
      }
      for (const [lx, ly, lz] of portalPositions) {
        if (inBounds(lx, ly, lz)) {
          blockLight[idx(lx, ly, lz)] = 11;
          queue.push(lx, ly, lz);
        }
      }
      for (const [lx, ly, lz] of cyanLightPositions) {
        if (inBounds(lx, ly, lz)) {
          blockLight[idx(lx, ly, lz)] = 11;
          queue.push(lx, ly, lz);
        }
      }

      const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      let qHead = 0;
      while (qHead < queue.length) {
        const cx = queue[qHead++];
        const cy = queue[qHead++];
        const cz = queue[qHead++];
        const curL = blockLight[idx(cx, cy, cz)];
        if (curL <= 1) continue;
        for (const [dx, dy, dz] of dirs) {
          const nx = cx + dx, ny = cy + dy, nz = cz + dz;
          if (!inBounds(nx, ny, nz)) continue;
          const nb = getB(nx, ny, nz);
          if (isOpaque(nb)) continue;
          const nextL = curL - 1;
          const nIdx = idx(nx, ny, nz);
          if (nextL > blockLight[nIdx]) {
            blockLight[nIdx] = nextL;
            queue.push(nx, ny, nz);
          }
        }
      }
    }

    // =========================================================================
    // 4. MESH BUILDER WITH MINECRAFT PER-VERTEX AO & BATCH SPLITTING
    // =========================================================================
    interface RawBatch { pos: number[]; norm: number[]; uv: number[]; shade: number[]; blockLight: number[]; waterFlag: number[]; windFlag: number[]; idx: number[]; vCount: number; }
interface UploadedBatch { pos: WebGLBuffer | null; norm: WebGLBuffer | null; uv: WebGLBuffer | null; shade: WebGLBuffer | null; blockLight: WebGLBuffer | null; waterFlag: WebGLBuffer | null; windFlag: WebGLBuffer | null; ibo: WebGLBuffer | null; count: number; }
class MeshBatcher {
  batches: RawBatch[] = [];
  cur!: RawBatch;
      constructor() {
        this.batches = [];
        this._newBatch();
      }
      _newBatch() {
        this.cur = { pos: [], norm: [], uv: [], shade: [], blockLight: [], waterFlag: [], windFlag: [], idx: [], vCount: 0 };
        this.batches.push(this.cur);
      }
      ensureSpace(vertsNeeded: number) {
        if (this.cur.vCount + vertsNeeded > 58000) this._newBatch();
      }
      addQuad(p0: number[], p1: number[], p2: number[], p3: number[], n: number[], tileIdx: number, shades: number[], lights: number[], waterFlag = 0, flipDiag = false, uvRect: number[] | null = null, windFlag = 0) {
        this.ensureSpace(4);
        const b = this.cur;
        const base = b.vCount;

        const pad = 0.0012;
        const tx = (tileIdx % 16) / 16;
        const ty = Math.floor(tileIdx / 16) / 16;
        const s = 1 / 16;

        let u0 = tx + pad, v0 = ty + pad;
        let u1 = tx + s - pad, v1 = ty + s - pad;
        if (uvRect) {
          u0 = tx + uvRect[0] * s + pad;
          v0 = ty + uvRect[1] * s + pad;
          u1 = tx + uvRect[2] * s - pad;
          v1 = ty + uvRect[3] * s - pad;
        }

        const pts = [p0, p1, p2, p3];
        const uvs = [[u0, v0], [u0, v1], [u1, v1], [u1, v0]];

        for (let i = 0; i < 4; i++) {
          b.pos.push(pts[i][0], pts[i][1], pts[i][2]);
          b.norm.push(n[0], n[1], n[2]);
          b.uv.push(uvs[i][0], uvs[i][1]);
          b.shade.push(shades[i]);
          b.blockLight.push(lights[i]);
          b.waterFlag.push(waterFlag);
          // For plants (windFlag == 1), only sway top vertices (i === 0 || i === 3)
          const wf = windFlag > 0.9 ? ((i === 0 || i === 3) ? 1.0 : 0.0) : windFlag;
          b.windFlag.push(wf);
        }

        if (flipDiag) {
          b.idx.push(base + 1, base + 2, base + 3, base + 1, base + 3, base + 0);
        } else {
          b.idx.push(base + 0, base + 1, base + 2, base + 0, base + 2, base + 3);
        }
        b.vCount += 4;
      }

      addBox(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tileList: number[], shadeMul = 1.0, lightVal = 0.0, windFlag = 0) {
        const sTop = [1.0 * shadeMul, 1.0 * shadeMul, 1.0 * shadeMul, 1.0 * shadeMul];
        const sBot = [0.5 * shadeMul, 0.5 * shadeMul, 0.5 * shadeMul, 0.5 * shadeMul];
        const sNS  = [0.82 * shadeMul, 0.82 * shadeMul, 0.82 * shadeMul, 0.82 * shadeMul];
        const sEW  = [0.68 * shadeMul, 0.68 * shadeMul, 0.68 * shadeMul, 0.68 * shadeMul];
        const lArr = [lightVal, lightVal, lightVal, lightVal];

        this.addQuad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], tileList[0], sTop, lArr, 0, false, null, windFlag);
        this.addQuad([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [0, -1, 0], tileList[1], sBot, lArr, 0, false, null, windFlag);
        this.addQuad([x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [0, 0, 1], tileList[2], sNS, lArr, 0, false, null, windFlag);
        this.addQuad([x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [0, 0, -1], tileList[3], sNS, lArr, 0, false, null, windFlag);
        this.addQuad([x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [1, 0, 0], tileList[4], sEW, lArr, 0, false, null, windFlag);
        this.addQuad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], tileList[5], sEW, lArr, 0, false, null, windFlag);
      }

      upload(gl: WebGLRenderingContext): UploadedBatch[] {
        return this.batches.map((b) => {
          const makeVBO = (arr: number[]) => {
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
            return buf;
          };
          const ibo = gl.createBuffer();
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b.idx), gl.STATIC_DRAW);
          return {
            pos: makeVBO(b.pos),
            norm: makeVBO(b.norm),
            uv: makeVBO(b.uv),
            shade: makeVBO(b.shade),
            blockLight: makeVBO(b.blockLight),
            waterFlag: makeVBO(b.waterFlag),
            windFlag: makeVBO(b.windFlag),
            ibo,
            count: b.idx.length,
          };
        });
      }
    }

    const AO_TABLE = [0.46, 0.66, 0.84, 1.0];
    function vertexAO(s1: number, s2: number, c: number) {
      if (s1 && s2) return AO_TABLE[0];
      return AO_TABLE[3 - (s1 + s2 + c)];
    }

    function buildWorldMeshes(gl: WebGLRenderingContext) {
      const solidBatcher = new MeshBatcher();
      const waterBatcher = new MeshBatcher();

      const occludesAO = (x: number, y: number, z: number) => isOpaque(getB(x, y, z)) ? 1 : 0;
      const sampleLight = (x: number, y: number, z: number) => (inBounds(x, y, z) ? blockLight[idx(x, y, z)] / 15.0 : 0.0);

      for (let y = 0; y < WY; y++) {
        for (let z = 0; z < WZ; z++) {
          for (let x = 0; x < WX; x++) {
            const id = getB(x, y, z);
            if (id === B.AIR) continue;

            // Water blocks
            if (id === B.WATER) {
              const topBlock = getB(x, y + 1, z);
              const hTop = (topBlock === B.WATER) ? 1.0 : 0.86;
              const l = Math.max(sampleLight(x, y, z), sampleLight(x, y + 1, z));

              if (topBlock !== B.WATER && !isOpaque(topBlock)) {
                const f0 = (isSolid(getB(x - 1, y, z)) || isSolid(getB(x, y, z - 1)) || isSolid(getB(x - 1, y, z - 1))) ? 0.9 : 0.0;
                const f1 = (isSolid(getB(x - 1, y, z)) || isSolid(getB(x, y, z + 1)) || isSolid(getB(x - 1, y, z + 1))) ? 0.9 : 0.0;
                const f2 = (isSolid(getB(x + 1, y, z)) || isSolid(getB(x, y, z + 1)) || isSolid(getB(x + 1, y, z + 1))) ? 0.9 : 0.0;
                const f3 = (isSolid(getB(x + 1, y, z)) || isSolid(getB(x, y, z - 1)) || isSolid(getB(x + 1, y, z - 1))) ? 0.9 : 0.0;
                waterBatcher.addQuad(
                  [x, y + hTop, z], [x, y + hTop, z + 1], [x + 1, y + hTop, z + 1], [x + 1, y + hTop, z],
                  [0, 1, 0], TILE.WATER, [1, 1, 1, 1], [l, l, l, l], 1.0, false, null, Math.max(f0, f1, f2, f3)
                );
              }
              if (z + 1 < WZ && getB(x, y, z + 1) === B.AIR) {
                waterBatcher.addQuad([x, y + hTop, z + 1], [x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + hTop, z + 1], [0, 0, 1], TILE.WATER, [0.85, 0.85, 0.85, 0.85], [l, l, l, l], 1.0);
              }
              if (z - 1 >= 0 && getB(x, y, z - 1) === B.AIR) {
                waterBatcher.addQuad([x + 1, y + hTop, z], [x + 1, y, z], [x, y, z], [x, y + hTop, z], [0, 0, -1], TILE.WATER, [0.85, 0.85, 0.85, 0.85], [l, l, l, l], 1.0);
              }
              if (x + 1 < WX && getB(x + 1, y, z) === B.AIR) {
                waterBatcher.addQuad([x + 1, y + hTop, z + 1], [x + 1, y, z + 1], [x + 1, y, z], [x + 1, y + hTop, z], [1, 0, 0], TILE.WATER, [0.75, 0.75, 0.75, 0.75], [l, l, l, l], 1.0);
              }
              if (x - 1 >= 0 && getB(x - 1, y, z) === B.AIR) {
                waterBatcher.addQuad([x, y + hTop, z], [x, y, z], [x, y, z + 1], [x, y + hTop, z + 1], [-1, 0, 0], TILE.WATER, [0.75, 0.75, 0.75, 0.75], [l, l, l, l], 1.0);
              }
              continue;
            }

            // Swirling Nether Portal pane (translucent pass, waterFlag = 2.0)
            if (id === B.NETHER_PORTAL) {
              const lArr = [0.95, 0.95, 0.95, 0.95];
              const sArr = [1, 1, 1, 1];
              waterBatcher.addQuad([x, y + 1, z + 0.62], [x, y, z + 0.62], [x + 1, y, z + 0.62], [x + 1, y + 1, z + 0.62], [0, 0, 1], TILE.NETHER_PORTAL, sArr, lArr, 2.0);
              waterBatcher.addQuad([x + 1, y + 1, z + 0.38], [x + 1, y, z + 0.38], [x, y, z + 0.38], [x, y + 1, z + 0.38], [0, 0, -1], TILE.NETHER_PORTAL, sArr, lArr, 2.0);
              continue;
            }

            // Animated Cliffside Waterfall Cascade clinging flush to solid rock face (waterFlag = 4.0)
            if (id === B.WATERFALL) {
              const lArr = [0.58, 0.58, 0.58, 0.58];
              const sArr = [1, 1, 1, 1];
              waterBatcher.addQuad([x, y + 1, z + 0.42], [x, y, z + 0.42], [x + 1, y, z + 0.42], [x + 1, y + 1, z + 0.42], [0, 0, 1], TILE.WATERFALL, sArr, lArr, 4.0);
              waterBatcher.addQuad([x + 1, y + 1, z + 0.02], [x + 1, y, z + 0.02], [x, y, z + 0.02], [x, y + 1, z + 0.02], [0, 0, -1], TILE.WATERFALL, sArr, lArr, 4.0);
              waterBatcher.addQuad([x + 0.96, y + 1, z + 0.42], [x + 0.96, y, z + 0.42], [x + 0.96, y, z + 0.02], [x + 0.96, y + 1, z + 0.02], [1, 0, 0], TILE.WATERFALL, sArr, lArr, 4.0);
              waterBatcher.addQuad([x + 0.04, y + 1, z + 0.02], [x + 0.04, y, z + 0.02], [x + 0.04, y, z + 0.42], [x + 0.04, y + 1, z + 0.42], [-1, 0, 0], TILE.WATERFALL, sArr, lArr, 4.0);
              if (getB(x, y + 1, z) !== B.WATERFALL) {
                waterBatcher.addQuad([x, y + 0.92, z], [x, y + 0.92, z + 0.42], [x + 1, y + 0.92, z + 0.42], [x + 1, y + 0.92, z], [0, 1, 0], TILE.WATERFALL, sArr, lArr, 4.0);
              }
              continue;
            }

            // Hanging Flowering Vines (swaying in breeze)
            if (id === B.VINE) {
              const l = sampleLight(x, y, z);
              const lArr = [l, l, l, l];
              const s = [0.95, 0.95, 0.95, 0.95];
              const o = 0.18;
              solidBatcher.addQuad([x + o, y + 1, z + o], [x + o, y, z + o], [x + 1 - o, y, z + 1 - o], [x + 1 - o, y + 1, z + 1 - o], [0.7, 0.2, -0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.65);
              solidBatcher.addQuad([x + 1 - o, y + 1, z + 1 - o], [x + 1 - o, y, z + 1 - o], [x + o, y, z + o], [x + o, y + 1, z + o], [-0.7, 0.2, 0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.65);
              solidBatcher.addQuad([x + 1 - o, y + 1, z + o], [x + 1 - o, y, z + o], [x + o, y, z + 1 - o], [x + o, y + 1, z + 1 - o], [-0.7, 0.2, -0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.65);
              solidBatcher.addQuad([x + o, y + 1, z + 1 - o], [x + o, y, z + 1 - o], [x + 1 - o, y, z + o], [x + 1 - o, y + 1, z + o], [0.7, 0.2, 0.7], TILE.FLOWERING_VINE, s, lArr, 0, false, null, 0.65);
              continue;
            }

            // Floating Lily Pad & Glowing Pink Water Lotus Bloom (sits right on water at y - 0.11)
            if (id === B.LILY_PAD || id === B.LOTUS) {
              const l = Math.max(0.25, sampleLight(x, y, z));
              const lArr = [l, l, l, l];
              const s = [0.98, 0.98, 0.98, 0.98];
              const py = y - 0.11;
              solidBatcher.addQuad([x + 0.06, py, z + 0.06], [x + 0.06, py, z + 0.94], [x + 0.94, py, z + 0.94], [x + 0.94, py, z + 0.06], [0, 1, 0], TILE.LILY_PAD, s, lArr, 0, false, null, 0.15);
              solidBatcher.addQuad([x + 0.94, py - 0.01, z + 0.06], [x + 0.94, py - 0.01, z + 0.94], [x + 0.06, py - 0.01, z + 0.94], [x + 0.06, py - 0.01, z + 0.06], [0, -1, 0], TILE.LILY_PAD, s, lArr, 0);
              if (id === B.LOTUS) {
                const lo = 0.22;
                const flArr = [0.78, 0.78, 0.78, 0.78];
                solidBatcher.addQuad([x + lo, py + 0.56, z + lo], [x + lo, py, z + lo], [x + 1 - lo, py, z + 1 - lo], [x + 1 - lo, py + 0.56, z + 1 - lo], [0.7, 0.4, -0.7], TILE.LOTUS_PINK, s, flArr, 0, false, null, 0.4);
                solidBatcher.addQuad([x + 1 - lo, py + 0.56, z + 1 - lo], [x + 1 - lo, py, z + 1 - lo], [x + lo, py, z + lo], [x + lo, py + 0.56, z + lo], [-0.7, 0.4, 0.7], TILE.LOTUS_PINK, s, flArr, 0, false, null, 0.4);
                solidBatcher.addQuad([x + 1 - lo, py + 0.56, z + lo], [x + 1 - lo, py, z + lo], [x + lo, py, z + 1 - lo], [x + lo, py + 0.56, z + 1 - lo], [-0.7, 0.4, -0.7], TILE.LOTUS_PINK, s, flArr, 0, false, null, 0.4);
                solidBatcher.addQuad([x + lo, py + 0.56, z + 1 - lo], [x + lo, py, z + 1 - lo], [x + 1 - lo, py, z + lo], [x + 1 - lo, py + 0.56, z + lo], [0.7, 0.4, 0.7], TILE.LOTUS_PINK, s, flArr, 0, false, null, 0.4);
              }
              continue;
            }

            // Fallen Cherry Pink Petals Carpet hugging grass/moss blocks
            if (id === B.PINK_PETALS) {
              const l = Math.max(0.18, sampleLight(x, y, z));
              const lArr = [l, l, l, l];
              const s = [0.98, 0.98, 0.98, 0.98];
              const py = y + 0.04;
              solidBatcher.addQuad([x + 0.04, py, z + 0.04], [x + 0.04, py, z + 0.96], [x + 0.96, py, z + 0.96], [x + 0.96, py, z + 0.04], [0, 1, 0], TILE.PINK_PETALS, s, lArr, 0, false, null, 0.12);
              continue;
            }

            // Cross-billboard plants (with wind sway!)
            if (isPlant(id)) {
              const tileMap: Record<number, number> = {
                [B.TALL_GRASS]: TILE.TALL_GRASS,
                [B.POPPY]: TILE.POPPY,
                [B.DANDELION]: TILE.DANDELION,
                [B.SUGAR_CANE]: TILE.SUGAR_CANE,
                [B.KELP]: TILE.KELP,
                [B.WHEAT]: TILE.WHEAT,
                [B.BAMBOO]: TILE.BAMBOO,
                [B.REEDS]: TILE.REEDS,
                [B.FERN]: TILE.FERN,
                [B.BLUE_ORCHID]: TILE.BLUE_ORCHID,
              };
              const tile = tileMap[id];
              const l = sampleLight(x, y, z);
              const lArr = [l, l, l, l];
              const s = [0.94, 0.94, 0.94, 0.94];
              const o = id === B.BAMBOO ? 0.18 : 0.14;
              const wf = (id === B.SUGAR_CANE || id === B.BAMBOO || id === B.REEDS) ? 0.48 : 1.0;
              solidBatcher.addQuad([x + o, y + 1, z + o], [x + o, y, z + o], [x + 1 - o, y, z + 1 - o], [x + 1 - o, y + 1, z + 1 - o], [0.7, 0.4, -0.7], tile, s, lArr, 0, false, null, wf);
              solidBatcher.addQuad([x + 1 - o, y + 1, z + 1 - o], [x + 1 - o, y, z + 1 - o], [x + o, y, z + o], [x + o, y + 1, z + o], [-0.7, 0.4, 0.7], tile, s, lArr, 0, false, null, wf);
              solidBatcher.addQuad([x + 1 - o, y + 1, z + o], [x + 1 - o, y, z + o], [x + o, y, z + 1 - o], [x + o, y + 1, z + 1 - o], [-0.7, 0.4, -0.7], tile, s, lArr, 0, false, null, wf);
              solidBatcher.addQuad([x + o, y + 1, z + 1 - o], [x + o, y, z + 1 - o], [x + 1 - o, y, z + o], [x + 1 - o, y + 1, z + o], [0.7, 0.4, 0.7], tile, s, lArr, 0, false, null, wf);
              continue;
            }

            // Torch micro-block
            if (id === B.TORCH) {
              solidBatcher.addBox(x + 0.4375, y, z + 0.4375, x + 0.5625, y + 0.625, z + 0.5625, [
                TILE.TORCH_TOP, TILE.OAK_PLANKS, TILE.TORCH_SIDE, TILE.TORCH_SIDE, TILE.TORCH_SIDE, TILE.TORCH_SIDE
              ], 1.0, 1.0);
              continue;
            }

            // Lantern micro-block
            if (id === B.LANTERN) {
              solidBatcher.addBox(x + 0.3125, y, z + 0.3125, x + 0.6875, y + 0.56, z + 0.6875, [
                TILE.LANTERN_TOP, TILE.LANTERN_TOP, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE
              ], 1.0, 1.0);
              continue;
            }

            // Beach Campfire micro-block (crossed logs + glowing bed)
            if (id === B.CAMPFIRE) {
              const logT = [TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG, TILE.CAMPFIRE_LOG];
              solidBatcher.addBox(x + 0.06, y, z + 0.14, x + 0.94, y + 0.22, z + 0.38, logT, 1.0, 1.0);
              solidBatcher.addBox(x + 0.06, y, z + 0.62, x + 0.94, y + 0.22, z + 0.86, logT, 1.0, 1.0);
              solidBatcher.addBox(x + 0.14, y + 0.18, z + 0.06, x + 0.38, y + 0.40, z + 0.94, logT, 1.0, 1.0);
              solidBatcher.addBox(x + 0.62, y + 0.18, z + 0.06, x + 0.86, y + 0.40, z + 0.94, logT, 1.0, 1.0);
              solidBatcher.addBox(x + 0.34, y + 0.04, z + 0.34, x + 0.66, y + 0.26, z + 0.66, [
                TILE.TORCH_TOP, TILE.CAMPFIRE_LOG, TILE.TORCH_TOP, TILE.TORCH_TOP, TILE.TORCH_TOP, TILE.TORCH_TOP
              ], 1.0, 1.0);
              continue;
            }

            // Sea Pickle micro-block cluster
            if (id === B.SEA_PICKLE) {
              const spT = [TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE, TILE.SEA_PICKLE];
              solidBatcher.addBox(x + 0.28, y, z + 0.28, x + 0.52, y + 0.38, z + 0.52, spT, 1.0, 1.0);
              solidBatcher.addBox(x + 0.54, y, z + 0.48, x + 0.74, y + 0.28, z + 0.68, spT, 1.0, 1.0);
              continue;
            }

            // Fence post micro-block
            if (id === B.FENCE) {
              const l = sampleLight(x, y, z);
              solidBatcher.addBox(x + 0.375, y, z + 0.375, x + 0.625, y + 1.0, z + 0.625, [
                TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS
              ], 1.0, l);
              continue;
            }

            // Standard Solid / Leaf Block with Per-Vertex AO & smooth shore / snow slope bevels
            const tex = getBlockTextures(id);
            const isLeaf = id === B.OAK_LEAVES || id === B.BIRCH_LEAVES || id === B.AZALEA_LEAVES || id === B.PINE_LEAVES || id === B.CHERRY_LEAVES || id === B.AUTUMN_LEAVES || id === B.WARPED_LEAVES;
            const wf = isLeaf ? 0.24 : 0.0;
            const blockTopOffset = (bx: number, by: number, bz: number): number => {
              const bid = getB(bx, by, bz);
              if (bid === B.FARMLAND) return 0.9375;
              if (bid === B.SNOW && getB(bx, by + 1, bz) === B.AIR) return 0.58;
              if (bid === B.SAND && getB(bx, by + 1, bz) === B.AIR) {
                if (by === WATER_LEVEL && (getB(bx + 1, by, bz) === B.WATER || getB(bx - 1, by, bz) === B.WATER || getB(bx, by, bz + 1) === B.WATER || getB(bx, by, bz - 1) === B.WATER)) {
                  return 0.86;
                }
                let airCount = 0;
                if (getB(bx + 1, by, bz) === B.AIR) airCount++;
                if (getB(bx - 1, by, bz) === B.AIR) airCount++;
                if (getB(bx, by, bz + 1) === B.AIR) airCount++;
                if (getB(bx, by, bz - 1) === B.AIR) airCount++;
                if (airCount >= 2) return 0.72;
              }
              if ((bid === B.GRASS || bid === B.MOSS || bid === B.PODZOL) && getB(bx, by + 1, bz) === B.AIR) {
                let airCount = 0;
                if (getB(bx + 1, by, bz) === B.AIR) airCount++;
                if (getB(bx - 1, by, bz) === B.AIR) airCount++;
                if (getB(bx, by, bz + 1) === B.AIR) airCount++;
                if (getB(bx, by, bz - 1) === B.AIR) airCount++;
                if (airCount >= 2) return 0.74;
              }
              return 1.0;
            };
            const isOpaqueFull = (bx: number, by: number, bz: number) => isOpaque(getB(bx, by, bz)) && blockTopOffset(bx, by, bz) >= 0.99;
            const topOffset = blockTopOffset(x, y, z);
            const blockAO = (v: number) => (id === B.SAND ? 0.94 + 0.06 * v : v);

            if (!isOpaque(getB(x, y + 1, z))) {
              const l = id === B.GLOWSTONE ? 1.0 : sampleLight(x, y + 1, z);
              const ny = y + 1;
              const ao0 = blockAO(vertexAO(occludesAO(x - 1, ny, z), occludesAO(x, ny, z - 1), occludesAO(x - 1, ny, z - 1)));
              const ao1 = blockAO(vertexAO(occludesAO(x - 1, ny, z), occludesAO(x, ny, z + 1), occludesAO(x - 1, ny, z + 1)));
              const ao2 = blockAO(vertexAO(occludesAO(x + 1, ny, z), occludesAO(x, ny, z + 1), occludesAO(x + 1, ny, z + 1)));
              const ao3 = blockAO(vertexAO(occludesAO(x + 1, ny, z), occludesAO(x, ny, z - 1), occludesAO(x + 1, ny, z - 1)));
              solidBatcher.addQuad(
                [x, y + topOffset, z], [x, y + topOffset, z + 1], [x + 1, y + topOffset, z + 1], [x + 1, y + topOffset, z],
                [0, 1, 0], tex[0], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf
              );
            }

            if (y > 0 && !isOpaque(getB(x, y - 1, z))) {
              const l = id === B.GLOWSTONE ? 1.0 : sampleLight(x, y - 1, z);
              const m = 0.52;
              solidBatcher.addQuad(
                [x, y, z + 1], [x, y, z], [x + 1, y, z], [x + 1, y, z + 1],
                [0, -1, 0], tex[1], [m, m, m, m], [l, l, l, l], 0, false, null, wf
              );
            }

            if ((z < WZ - 1 || y > 2) && !isOpaqueFull(x, y, z + 1)) {
              const l = id === B.GLOWSTONE ? 1.0 : sampleLight(x, y, z + 1);
              const nz = z + 1;
              const m = id === B.SAND ? 0.96 : 0.84;
              const ao0 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x - 1, y + 1, nz))) * m;
              const ao1 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x - 1, y - 1, nz))) * m;
              const ao2 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x + 1, y - 1, nz))) * m;
              const ao3 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x + 1, y + 1, nz))) * m;
              solidBatcher.addQuad(
                [x, y + topOffset, z + 1], [x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + topOffset, z + 1],
                [0, 0, 1], tex[2], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf
              );
            }

            if ((z > 0 || y > 2) && !isOpaqueFull(x, y, z - 1)) {
              const l = id === B.GLOWSTONE ? 1.0 : sampleLight(x, y, z - 1);
              const nz = z - 1;
              const m = id === B.SAND ? 0.96 : 0.84;
              const ao0 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x + 1, y + 1, nz))) * m;
              const ao1 = blockAO(vertexAO(occludesAO(x + 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x + 1, y - 1, nz))) * m;
              const ao2 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y - 1, nz), occludesAO(x - 1, y - 1, nz))) * m;
              const ao3 = blockAO(vertexAO(occludesAO(x - 1, y, nz), occludesAO(x, y + 1, nz), occludesAO(x - 1, y + 1, nz))) * m;
              solidBatcher.addQuad(
                [x + 1, y + topOffset, z], [x + 1, y, z], [x, y, z], [x, y + topOffset, z],
                [0, 0, -1], tex[3], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf
              );
            }

            if ((x < WX - 1 || y > 2) && !isOpaqueFull(x + 1, y, z)) {
              const l = id === B.GLOWSTONE ? 1.0 : sampleLight(x + 1, y, z);
              const nx = x + 1;
              const m = id === B.SAND ? 0.92 : 0.70;
              const ao0 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z + 1))) * m;
              const ao1 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z + 1))) * m;
              const ao2 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z - 1))) * m;
              const ao3 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z - 1))) * m;
              solidBatcher.addQuad(
                [x + 1, y + topOffset, z + 1], [x + 1, y, z + 1], [x + 1, y, z], [x + 1, y + topOffset, z],
                [1, 0, 0], tex[4], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf
              );
            }

            if ((x > 0 || y > 2) && !isOpaqueFull(x - 1, y, z)) {
              const l = id === B.GLOWSTONE ? 1.0 : sampleLight(x - 1, y, z);
              const nx = x - 1;
              const m = id === B.SAND ? 0.92 : 0.70;
              const ao0 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z - 1))) * m;
              const ao1 = blockAO(vertexAO(occludesAO(nx, y, z - 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z - 1))) * m;
              const ao2 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y - 1, z), occludesAO(nx, y - 1, z + 1))) * m;
              const ao3 = blockAO(vertexAO(occludesAO(nx, y, z + 1), occludesAO(nx, y + 1, z), occludesAO(nx, y + 1, z + 1))) * m;
              solidBatcher.addQuad(
                [x, y + topOffset, z], [x, y, z], [x, y, z + 1], [x, y + topOffset, z + 1],
                [-1, 0, 0], tex[5], [ao0, ao1, ao2, ao3], [l, l, l, l], 0, ao0 + ao2 < ao1 + ao3, null, wf
              );
            }
          }
        }
      }

      // Helper to build an origin-centered box mesh for animated entities
      function makePart(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tiles: number[]) {
        const mb = new MeshBatcher();
        mb.addBox(x0, y0, z0, x1, y1, z1, tiles);
        return mb.upload(gl);
      }

      // Double-Sided Framed HACKTONIX 27 Sky Banner floating cleanly above Mount Hacktonix
      const FONT_3X5: Record<string, string[]> = {
        H: ["101", "101", "111", "101", "101"],
        A: ["010", "101", "111", "101", "101"],
        C: ["111", "100", "100", "100", "111"],
        K: ["101", "101", "110", "101", "101"],
        T: ["111", "010", "010", "010", "010"],
        O: ["111", "101", "101", "101", "111"],
        N: ["1001", "1101", "1011", "1001", "1001"],
        I: ["111", "010", "010", "010", "111"],
        X: ["101", "101", "010", "101", "101"],
        "2": ["111", "001", "111", "100", "111"],
        "7": ["111", "001", "010", "010", "010"],
        " ": ["000", "000", "000", "000", "000"],
      };
      const signBatch = new MeshBatcher();
      const signWord = "HACKTONIX 27";
      const sUnit = 0.62;
      let totalUnits = 0;
      for (let li = 0; li < signWord.length; li++) {
        totalUnits += FONT_3X5[signWord[li]][0].length + (li < signWord.length - 1 ? 1 : 0);
      }
      const signW = totalUnits * sUnit;
      const signStartX = -signW * 0.5;
      const signBaseY = -2.5 * sUnit;
      const signZ = 0.0;
      const darkTextT = [TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN, TILE.OBSIDIAN];
      const goldPlateT = [TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK, TILE.GOLD_BLOCK];
      const woodFrameT = [TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE, TILE.CHERRY_LOG_SIDE];

      // Dark wooden frame + warm golden backing plate + bold dark pixel lettering on BOTH sides
      const padX = 0.65, padY = 0.55;
      const fx0 = signStartX - padX, fx1 = signStartX + signW + padX;
      const fy0 = signBaseY - padY, fy1 = signBaseY + 5 * sUnit + padY;
      signBatch.addBox(fx0, fy0, signZ - 0.14, fx1, fy1, signZ + 0.14, goldPlateT, 0.96, 0.52);
      signBatch.addBox(fx0 - 0.25, fy1, signZ - 0.32, fx1 + 0.25, fy1 + 0.40, signZ + 0.32, woodFrameT, 0.92, 0.08);
      signBatch.addBox(fx0 - 0.25, fy0 - 0.40, signZ - 0.32, fx1 + 0.25, fy0, signZ + 0.32, woodFrameT, 0.92, 0.08);
      signBatch.addBox(fx0 - 0.40, fy0 - 0.40, signZ - 0.32, fx0, fy1 + 0.40, signZ + 0.32, woodFrameT, 0.92, 0.08);
      signBatch.addBox(fx1, fy0 - 0.40, signZ - 0.32, fx1 + 0.40, fy1 + 0.40, signZ + 0.32, woodFrameT, 0.92, 0.08);

      let curXFront = signStartX;
      let curXBack = signStartX + signW;
      for (let li = 0; li < signWord.length; li++) {
        const glyph = FONT_3X5[signWord[li]];
        const gW = glyph[0].length;
        curXBack -= gW * sUnit;
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < gW; col++) {
            if (glyph[row][col] === "1") {
              const by = signBaseY + (4 - row) * sUnit;
              const bxF = curXFront + col * sUnit;
              signBatch.addBox(bxF, by, signZ + 0.14, bxF + sUnit, by + sUnit, signZ + 0.44, darkTextT, 0.92, 0.0);
              const bxB = curXBack + (gW - 1 - col) * sUnit;
              signBatch.addBox(bxB, by, signZ - 0.44, bxB + sUnit, by + sUnit, signZ - 0.14, darkTextT, 0.92, 0.0);
            }
          }
        }
        curXFront += (gW + 1) * sUnit;
        curXBack -= sUnit;
      }

      // Floating Sky Citadel Ruins, Ore Shrines & Hanging Glowberries/Lanterns flanking HACKTONIX
      const skyIsleWestBatch = new MeshBatcher();
      const skyIsleEastBatch = new MeshBatcher();
      const skyShardBatch = new MeshBatcher();
      const allT = (t: number) => [t, t, t, t, t, t];
      const grassIsleT = [TILE.GRASS_TOP, TILE.DIRT, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE, TILE.GRASS_SIDE];
      const lanternIsleT = [TILE.LANTERN_TOP, TILE.LANTERN_TOP, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE];

      const addSkyCitadelIsle = (mb: MeshBatcher, cx: number, cy: number, cz: number, theme: "emerald" | "amethyst") => {
        // Organic tapered floating island base + mossy sky turf
        mb.addBox(cx - 2.3, cy, cz - 1.9, cx + 2.3, cy + 0.85, cz + 1.9, grassIsleT, 0.96, 0.05);
        mb.addBox(cx - 2.8, cy + 0.1, cz - 1.1, cx - 2.1, cy + 0.72, cz + 1.1, allT(TILE.MOSS), 0.94, 0.05);
        mb.addBox(cx + 2.1, cy + 0.1, cz - 1.2, cx + 2.8, cy + 0.75, cz + 1.2, allT(TILE.MOSS), 0.94, 0.05);
        mb.addBox(cx - 1.8, cy - 1.2, cz - 1.5, cx + 1.8, cy, cz + 1.5, allT(TILE.MOSSY_COBBLE), 0.86, 0.0);
        mb.addBox(cx - 1.15, cy - 2.3, cz - 1.05, cx + 1.15, cy - 1.2, cz + 1.05, allT(TILE.STONE), 0.80, 0.0);
        mb.addBox(cx - 0.55, cy - 3.6, cz - 0.55, cx + 0.55, cy - 2.3, cz + 0.55, allT(TILE.CRYING_OBSIDIAN), 0.92, 0.45);

        // Ancient Sky Citadel Ruin Shrine & Glowing Ore Cluster on top
        mb.addBox(cx - 1.4, cy + 0.85, cz - 1.2, cx + 1.4, cy + 1.35, cz + 1.2, allT(TILE.STONE_BRICKS), 0.92, 0.08);
        mb.addBox(cx - 1.25, cy + 1.35, cz - 0.9, cx - 0.75, cy + 3.7, cz - 0.4, allT(TILE.DEEPSLATE_BRICKS), 0.90, 0.08);
        mb.addBox(cx + 0.75, cy + 1.35, cz - 0.9, cx + 1.25, cy + 2.9, cz - 0.4, allT(TILE.STONE_BRICKS), 0.90, 0.08);
        mb.addBox(cx - 1.3, cy + 3.7, cz - 0.95, cx - 0.35, cy + 4.15, cz - 0.35, allT(TILE.MOSSY_COBBLE), 0.90, 0.08);

        const coreTile = theme === "emerald" ? TILE.EMERALD_BLOCK : TILE.CRYING_OBSIDIAN;
        const trimTile = theme === "emerald" ? TILE.DIAMOND_ORE : TILE.GOLD_BLOCK;
        mb.addBox(cx - 0.42, cy + 1.35, cz - 0.42, cx + 0.42, cy + 2.15, cz + 0.42, allT(trimTile), 0.95, 0.55);
        mb.addBox(cx - 0.32, cy + 2.15, cz - 0.32, cx + 0.32, cy + 3.05, cz + 0.32, allT(coreTile), 1.0, 0.95);
        mb.addBox(cx - 0.18, cy + 3.05, cz - 0.18, cx + 0.18, cy + 3.45, cz + 0.18, allT(TILE.GLOWSTONE), 1.0, 1.0);

        // Hanging Glowberries (vines + luminous tips) & suspended Sky Lantern
        const vinePts: [number, number, number][] = [
          [cx - 1.9, cz + 0.9, 1.8],
          [cx + 1.8, cz + 0.8, 2.2],
          [cx + 1.2, cz - 1.2, 1.5],
        ];
        for (const [vx, vz, vLen] of vinePts) {
          mb.addBox(vx - 0.08, cy - vLen, vz - 0.08, vx + 0.08, cy, vz + 0.08, allT(TILE.FLOWERING_VINE), 0.95, 0.25);
          mb.addBox(vx - 0.14, cy - vLen - 0.26, vz - 0.14, vx + 0.14, cy - vLen, vz + 0.14, allT(TILE.GLOWSTONE), 1.0, 1.0);
        }
        // Hanging wrought chain + lantern
        mb.addBox(cx - 1.35, cy - 1.5, cz - 0.05, cx - 1.25, cy - 0.1, cz + 0.05, allT(TILE.DEEPSLATE_BRICKS), 0.85, 0.1);
        mb.addBox(cx - 1.52, cy - 2.05, cz - 0.22, cx - 1.08, cy - 1.5, cz + 0.22, lanternIsleT, 1.0, 1.0);
        // Trailing torn rock chunks hovering underneath each floating island
        mb.addBox(cx - 0.9, cy - 4.7, cz + 0.3, cx - 0.2, cy - 3.9, cz + 1.0, allT(TILE.STONE), 0.78, 0.0);
        mb.addBox(cx + 0.3, cy - 5.4, cz - 0.8, cx + 0.9, cy - 4.8, cz - 0.2, allT(TILE.MOSSY_COBBLE), 0.76, 0.0);
      };

      addSkyCitadelIsle(skyIsleWestBatch, 58.0, 43.8, 46.2, "emerald");
      addSkyCitadelIsle(skyIsleEastBatch, 102.0, 44.1, 46.2, "amethyst");

      // Hanging chains & glowing energy tethers anchoring both floating islands to the mountain ridge & Schedule spur
      const findTerrainAnchorY = (tx: number, tz: number, fallbackY: number): number => {
        const ix = Math.max(0, Math.min(WX - 1, Math.floor(tx)));
        const iz = Math.max(0, Math.min(WZ - 1, Math.floor(tz)));
        for (let y = WY - 2; y >= WATER_LEVEL; y--) {
          const b = getB(ix, y, iz);
          if (
            b !== B.AIR &&
            b !== B.WATER &&
            b !== B.VINE &&
            b !== B.TALL_GRASS &&
            b !== B.OAK_LEAVES &&
            b !== B.BIRCH_LEAVES &&
            b !== B.AZALEA_LEAVES &&
            b !== B.PINE_LEAVES &&
            b !== B.CHERRY_LEAVES &&
            b !== B.AUTUMN_LEAVES &&
            b !== B.WARPED_LEAVES
          ) {
            return y + 1.0;
          }
        }
        return fallbackY;
      };
      const addAnchorTether = (x0: number, y0: number, z0: number, x1: number, fallbackY1: number, z1: number, gemTile: number) => {
        const groundY = findTerrainAnchorY(x1, z1, fallbackY1);
        const y1 = groundY - 0.25;
        const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
        const steps = Math.max(48, Math.ceil(dist * 4.5));
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const sag = Math.sin(u * Math.PI) * 1.4;
          const tx = x0 + (x1 - x0) * u;
          const ty = y0 + (y1 - y0) * u - sag;
          const tz = z0 + (z1 - z0) * u;
          solidBatcher.addBox(tx - 0.21, ty - 0.21, tz - 0.21, tx + 0.21, ty + 0.21, tz + 0.21, allT(TILE.DEEPSLATE_BRICKS), 0.94, 0.12);
          if (i % 5 === 0 && i > 0 && i < steps) {
            solidBatcher.addBox(tx - 0.26, ty - 0.26, tz - 0.26, tx + 0.26, ty + 0.26, tz + 0.26, allT(gemTile), 0.98, 0.85);
          }
        }
        // Grounded stone & crystal anchor pylon bolting the chain into the terrain
        solidBatcher.addBox(x1 - 0.45, groundY - 1.2, z1 - 0.45, x1 + 0.45, groundY + 0.55, z1 + 0.45, allT(TILE.DEEPSLATE_BRICKS), 0.92, 0.08);
        solidBatcher.addBox(x1 - 0.28, groundY + 0.55, z1 - 0.28, x1 + 0.28, groundY + 0.92, z1 + 0.28, allT(gemTile), 1.0, 0.88);
      };
      addAnchorTether(57.8, 41.4, 46.2, 44.5, 31.0, 56.5, TILE.EMERALD_BLOCK);
      addAnchorTether(58.2, 41.2, 46.2, 67.0, 34.0, 46.0, TILE.EMERALD_BLOCK);
      addAnchorTether(101.8, 41.5, 46.2, 93.0, 31.5, 47.0, TILE.CRYING_OBSIDIAN);

      // Small drifting emerald/amethyst crystal rocks framing HACKTONIX
      const shardSpecs: [number, number, number, number, number][] = [
        [62.8, 42.6, 46.7, 0.62, TILE.EMERALD_BLOCK],
        [97.2, 42.9, 46.1, 0.62, TILE.CRYING_OBSIDIAN],
        [61.6, 48.9, 45.7, 0.48, TILE.CRYING_OBSIDIAN],
        [98.4, 49.1, 45.7, 0.48, TILE.EMERALD_BLOCK],
        [53.0, 41.6, 47.0, 0.56, TILE.GOLD_BLOCK],
        [107.0, 41.8, 47.0, 0.56, TILE.DIAMOND_ORE],
      ];
      for (const [sx, sy, sz, rad, gemTile] of shardSpecs) {
        skyShardBatch.addBox(sx - rad, sy - rad * 0.9, sz - rad, sx + rad, sy + rad * 0.45, sz + rad, allT(TILE.STONE), 0.85, 0.0);
        skyShardBatch.addBox(sx - rad * 0.6, sy + rad * 0.45, sz - rad * 0.6, sx + rad * 0.6, sy + rad * 1.45, sz + rad * 0.6, allT(gemTile), 1.0, 0.92);
        skyShardBatch.addBox(sx - 0.12, sy - rad * 1.55, sz - 0.12, sx + 0.12, sy - rad * 0.9, sz + 0.12, allT(TILE.GLOWSTONE), 1.0, 1.0);
      }

      // Collectible Floating Emerald Relic Gem + Player-Placed Glow Blocks
      const relicBatch = new MeshBatcher();
      relicBatch.addBox(-0.34, -0.34, -0.34, 0.34, 0.34, 0.34, allT(TILE.EMERALD_BLOCK), 1.0, 1.0);
      relicBatch.addBox(-0.22, 0.34, -0.22, 0.22, 0.56, 0.22, allT(TILE.GOLD_BLOCK), 1.0, 1.0);
      relicBatch.addBox(-0.22, -0.56, -0.22, 0.22, -0.34, 0.22, allT(TILE.GLOWSTONE), 1.0, 1.0);

      const makeGlowBlock = (tile: number) => {
        const gb = new MeshBatcher();
        gb.addBox(-0.5, 0, -0.5, 0.5, 1.0, 0.5, allT(tile), 1.0, 0.95);
        return gb.upload(gl);
      };
      const glowBlockBatches = [
        makeGlowBlock(TILE.EMERALD_BLOCK),
        makeGlowBlock(TILE.GOLD_BLOCK),
        makeGlowBlock(TILE.CRYING_OBSIDIAN),
        makeGlowBlock(TILE.LANTERN_SIDE),
      ];

      // Dynamic Moored Sailboat (centered at origin, moored beside the pier with mast, sail & supply crate)
      const boatBatch = new MeshBatcher();
      const plankT = [TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS, TILE.OAK_PLANKS];
      const boatLogT = [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE];
      const boatSailT = [TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE];
      const rowboatBatch = new MeshBatcher();
      rowboatBatch.addBox(-0.70, 0, -0.40, 0.70, 0.22, 0.40, plankT);
      rowboatBatch.addBox(-0.70, 0.22, -0.40, 0.70, 0.46, -0.28, plankT);
      rowboatBatch.addBox(-0.70, 0.22, 0.28, 0.70, 0.46, 0.40, plankT);
      rowboatBatch.addBox(-0.70, 0.22, -0.28, -0.56, 0.46, 0.28, plankT);
      rowboatBatch.addBox(0.56, 0.22, -0.28, 0.70, 0.46, 0.28, plankT);
      boatBatch.addBox(-0.85, 0, -0.5, 0.85, 0.24, 0.5, plankT);
      boatBatch.addBox(-0.85, 0.24, -0.5, 0.85, 0.52, -0.35, plankT);
      boatBatch.addBox(-0.85, 0.24, 0.35, 0.85, 0.52, 0.5, plankT);
      boatBatch.addBox(-0.85, 0.24, -0.35, -0.70, 0.52, 0.35, plankT);
      boatBatch.addBox(0.70, 0.24, -0.35, 0.85, 0.52, 0.35, plankT);
      boatBatch.addBox(-0.08, 0.24, -0.08, 0.08, 2.35, 0.08, boatLogT);
      boatBatch.addBox(-0.04, 0.85, -0.75, 0.08, 2.05, 0.75, boatSailT, 1.0, 0.15);
      boatBatch.addBox(-0.55, 0.24, -0.25, -0.15, 0.64, 0.15, [TILE.CHEST_TOP, TILE.CHEST_TOP, TILE.CHEST_FRONT, TILE.CHEST_SIDE, TILE.CHEST_SIDE, TILE.CHEST_SIDE]);

      // Rotating Soft Gradient Light Beam for Mini Sea-Stack Lighthouse (lights: 1.0 near -> 0.0 at far tip)
      const lighthouseBeamBatch = new MeshBatcher();
      lighthouseBeamBatch.addQuad([0.35, 0.25, -0.25], [0.35, -0.25, -0.25], [17.5, -2.0, -3.2], [17.5, 2.0, -3.2], [0, 1, 0], TILE.BEACON_BEAM, [1, 1, 1, 1], [1.0, 1.0, 0.0, 0.0], 3.0);
      lighthouseBeamBatch.addQuad([0.35, 0.25, 0.25], [0.35, -0.25, 0.25], [17.5, -2.0, 3.2], [17.5, 2.0, 3.2], [0, 1, 0], TILE.BEACON_BEAM, [1, 1, 1, 1], [1.0, 1.0, 0.0, 0.0], 3.0);
      lighthouseBeamBatch.addQuad([0.35, 0.0, -0.28], [0.35, 0.0, 0.28], [17.5, 0.0, 3.4], [17.5, 0.0, -3.4], [0, 1, 0], TILE.BEACON_BEAM, [1, 1, 1, 1], [1.0, 1.0, 0.0, 0.0], 3.0);

      // Royal Galleon Ship (centered at origin, moored in eastern harbor)
      const galleonBatch = new MeshBatcher();
      const logT = [TILE.OAK_LOG_TOP, TILE.OAK_LOG_TOP, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE, TILE.OAK_LOG_SIDE];
      const sailT = [TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE];
      const bannerT = [TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER];
      // Hull & raised stern cabin
      galleonBatch.addBox(-2.2, -0.1, -1.0, 2.2, 0.45, 1.0, plankT);
      galleonBatch.addBox(-2.4, 0.45, -1.15, 2.4, 0.9, -0.95, logT);
      galleonBatch.addBox(-2.4, 0.45, 0.95, 2.4, 0.9, 1.15, logT);
      galleonBatch.addBox(-2.4, 0.45, -0.95, -2.15, 1.35, 0.95, plankT);
      galleonBatch.addBox(-2.35, 0.9, -1.1, -1.1, 1.45, 1.1, plankT);
      galleonBatch.addBox(2.2, 0.45, -0.55, 2.85, 0.95, 0.55, logT);
      // Mast, crow's nest, billowing sail & royal pennant
      galleonBatch.addBox(-0.18, 0.45, -0.18, 0.18, 5.4, 0.18, logT);
      galleonBatch.addBox(-0.45, 4.1, -0.45, 0.45, 4.35, 0.45, plankT);
      galleonBatch.addBox(-0.08, 1.65, -1.65, 0.16, 3.85, 1.65, sailT, 1.0, 0.12);
      galleonBatch.addBox(-0.06, 4.55, -0.06, 0.95, 5.25, 0.06, bannerT, 1.0, 0.15);

      // Dynamic Entity Parts (local space around [0,0,0])
      const woolT = [TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE];
      const legT = [TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE];
      const sheepParts = {
        body: makePart(-0.34, 0.38, -0.52, 0.34, 0.96, 0.52, woolT),
        head: makePart(-0.22, -0.22, -0.05, 0.22, 0.22, 0.42, [TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.SHEEP_FACE, TILE.WOOL_WHITE, TILE.WOOL_WHITE, TILE.WOOL_WHITE]),
        leg: makePart(-0.10, -0.38, -0.10, 0.10, 0.0, 0.10, legT),
      };

      const skinT = [TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_SKIN];
      const pigParts = {
        body: makePart(-0.28, 0.28, -0.42, 0.28, 0.72, 0.42, skinT),
        head: makePart(-0.22, -0.20, -0.04, 0.22, 0.24, 0.38, [TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_FACE, TILE.PIG_SKIN, TILE.PIG_SKIN, TILE.PIG_SKIN]),
        leg: makePart(-0.08, -0.28, -0.08, 0.08, 0.0, 0.08, skinT),
      };

      const fishT = [TILE.FISH_ORANGE, TILE.FISH_ORANGE, TILE.FISH_ORANGE, TILE.FISH_ORANGE, TILE.FISH_ORANGE, TILE.FISH_ORANGE];
      const fishParts = {
        body: makePart(-0.11, -0.12, -0.22, 0.11, 0.12, 0.22, fishT),
        tail: makePart(-0.04, -0.10, -0.22, 0.04, 0.10, 0.0, fishT),
      };

      const squidT = [TILE.SQUID_SKIN, TILE.SQUID_SKIN, TILE.SQUID_SKIN, TILE.SQUID_SKIN, TILE.SQUID_SKIN, TILE.SQUID_SKIN];
      const squidParts = {
        head: makePart(-0.22, 0.0, -0.22, 0.22, 0.56, 0.22, squidT),
        tentacle: makePart(-0.05, -0.42, -0.05, 0.05, 0.0, 0.05, squidT),
      };

      const beeParts = {
        body: makePart(-0.12, -0.10, -0.18, 0.12, 0.12, 0.18, [TILE.BEE_BODY, TILE.BEE_BODY, TILE.BEE_FACE, TILE.BEE_BODY, TILE.BEE_BODY, TILE.BEE_BODY]),
        wing: makePart(0.0, 0.0, -0.08, 0.24, 0.02, 0.08, [TILE.CLOUD, TILE.CLOUD, TILE.CLOUD, TILE.CLOUD, TILE.CLOUD, TILE.CLOUD]),
      };

      const birdBodyT = [TILE.BIRD_BODY, TILE.BIRD_BODY, TILE.BIRD_BODY, TILE.BIRD_BODY, TILE.BIRD_BODY, TILE.BIRD_BODY];
      const birdWingT = [TILE.BIRD_WING, TILE.BIRD_WING, TILE.BIRD_WING, TILE.BIRD_WING, TILE.BIRD_WING, TILE.BIRD_WING];
      const birdParts = {
        body: makePart(-0.14, -0.10, -0.26, 0.14, 0.12, 0.26, birdBodyT),
        wing: makePart(0.0, -0.02, -0.14, 0.56, 0.03, 0.12, birdWingT),
      };

      const npcTunicT = [TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER, TILE.ROYAL_BANNER];
      const npcHeadT = [TILE.SANDSTONE, TILE.SANDSTONE, TILE.SHEEP_FACE, TILE.SANDSTONE, TILE.SANDSTONE, TILE.SANDSTONE];
      const npcLegT = [TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS, TILE.DEEPSLATE_BRICKS];
      const npcLanternT = [TILE.LANTERN_TOP, TILE.LANTERN_TOP, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE, TILE.LANTERN_SIDE];
      const npcParts = {
        legs: makePart(-0.20, 0.0, -0.12, 0.20, 0.48, 0.12, npcLegT),
        body: makePart(-0.24, 0.48, -0.14, 0.24, 1.12, 0.14, npcTunicT),
        head: makePart(-0.20, 0.0, -0.20, 0.20, 0.40, 0.20, npcHeadT),
        arm: makePart(-0.08, -0.44, -0.08, 0.08, 0.06, 0.08, npcTunicT),
        lantern: makePart(-0.14, -0.34, -0.14, 0.14, 0.0, 0.14, npcLanternT),
      };

      // Layered Slow-Drifting Voxel Clouds at varying heights (lightweight 3D blocks)
      const voxelCloudBatch = new MeshBatcher();
      const cloudT = allT(TILE.CLOUD);
      const cloudSpecs: [number, number, number, number, number][] = [
        [-28, 53, 28, 10, 6], [18, 56, 46, 13, 7], [68, 59, 18, 12, 6],
        [114, 54, 42, 11, 6], [156, 57, 74, 14, 7], [-18, 55, 102, 11, 6],
        [44, 58, 132, 12, 6], [108, 53, 126, 10, 6], [76, 61, 86, 15, 7],
      ];
      for (const [cx, cy, cz, cw, cd] of cloudSpecs) {
        voxelCloudBatch.addBox(cx - cw * 0.5, cy, cz - cd * 0.5, cx + cw * 0.5, cy + 1.2, cz + cd * 0.5, cloudT, 0.96, 0.12);
        voxelCloudBatch.addBox(cx - cw * 0.3, cy + 1.2, cz - cd * 0.32, cx + cw * 0.3, cy + 2.1, cz + cd * 0.32, cloudT, 1.0, 0.16);
      }

      // 3 Tiny Silhouette Islands far out on the horizon for ocean depth
      const horizonIsles: [number, number, number, number][] = [
        [-34, -26, 8, 9],
        [192, 22, 9, 11],
        [182, 168, 7, 8],
      ];
      for (const [ix, iz, ir, ih] of horizonIsles) {
        solidBatcher.addBox(ix - ir, 2.0, iz - ir, ix + ir, WATER_LEVEL + 1.2, iz + ir, allT(TILE.SAND), 0.78, 0.0);
        solidBatcher.addBox(ix - ir * 0.65, WATER_LEVEL + 1.2, iz - ir * 0.65, ix + ir * 0.65, WATER_LEVEL + ih * 0.55, iz + ir * 0.65, allT(TILE.STONE), 0.74, 0.0);
        solidBatcher.addBox(ix - ir * 0.35, WATER_LEVEL + ih * 0.55, iz - ir * 0.35, ix + ir * 0.35, WATER_LEVEL + ih, iz + ir * 0.35, allT(TILE.PINE_LEAVES), 0.76, 0.0);
      }

      // Extend water ocean & seabed skirt seamlessly toward horizon fog (4 clean quads, zero stretched noise)
      const far = 260;
      const wy = WATER_LEVEL + 0.86;
      const addSkirt = (x0: number, z0: number, x1: number, z1: number) => {
        solidBatcher.addQuad(
          [x0, 3.0, z0], [x0, 3.0, z1], [x1, 3.0, z1], [x1, 3.0, z0],
          [0, 1, 0], TILE.SAND, [0.64, 0.64, 0.64, 0.64], [0, 0, 0, 0], 0, false, [0.35, 0.35, 0.65, 0.65]
        );
        waterBatcher.addQuad(
          [x0, wy, z0], [x0, wy, z1], [x1, wy, z1], [x1, wy, z0],
          [0, 1, 0], TILE.WATER, [1, 1, 1, 1], [0, 0, 0, 0], 1.0
        );
      };
      addSkirt(-far, -far, WX + far, 0);
      addSkirt(-far, WZ, WX + far, WZ + far);
      addSkirt(-far, 0, 0, WZ);
      addSkirt(WX, 0, WX + far, WZ);

      return {
        solid: solidBatcher.upload(gl),
        water: waterBatcher.upload(gl),
        clouds: voxelCloudBatch.upload(gl),
        relic: relicBatch.upload(gl),
        glowBlocks: glowBlockBatches,
        sign: signBatch.upload(gl),
        skyIsleWest: skyIsleWestBatch.upload(gl),
        skyIsleEast: skyIsleEastBatch.upload(gl),
        skyShards: skyShardBatch.upload(gl),
        boat: boatBatch.upload(gl),
        rowboat: rowboatBatch.upload(gl),
        lighthouseBeam: lighthouseBeamBatch.upload(gl),
        galleon: galleonBatch.upload(gl),
        sheepParts,
        pigParts,
        fishParts,
        squidParts,
        beeParts,
        birdParts,
        npcParts,
      };
    }

    // =========================================================================
    

// =========================================================================
// 5..7. WEBGL ENGINE INITIALIZER (WITH FULL REACT LIFECYCLE CLEANUP)
// =========================================================================
function initMinecraftWorld(
  canvas: HTMLCanvasElement,
  stateRef: React.MutableRefObject<EngineState>,
  tagRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>,
  callbacks: {
    onToggleWalk: (next: boolean) => void;
    onToggleAutoOrbit: (next: boolean) => void;
    onNearLandmark: (id: LandmarkId | null) => void;
    onInspectNear: () => void;
    onSelectLandmarkIdx: (idx: number) => void;
    onRelicCount?: (collected: number, total: number, unlockedNow?: boolean) => void;
    onCustomBlockCount?: (count: number) => void;
    onExitToHero: () => void;
    onWebGLError: () => void;
    onRegisterActions: (actions: EngineActions) => void;
    onQualityChange?: (q: "enhanced" | "balanced") => void;
  }
): () => void {
  const glCtx = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!glCtx) {
    callbacks.onWebGLError();
    return () => {};
  }
  const gl = glCtx;

function compileShader(type: number, src: string) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
      }
      return s;
    }

    function createProgram(vsSrc: string, fsSrc: string) {
      const p = gl.createProgram()!;
      gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(p);
      if (!p) throw new Error('Failed to create WebGLProgram');
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(p));
      }
      return p;
    }

    const FS_PREC = `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
      #else
        precision mediump float;
      #endif
    `;

    // World Block, Entity & Water Shader
    const worldVS = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUV;
      attribute float aShade;
      attribute float aBlockLight;
      attribute float aWaterFlag;
      attribute float aWindFlag;

      uniform mat4 uProj;
      uniform mat4 uView;
      uniform mat4 uModel;
      uniform vec3 uOffset;
      uniform float uTime;

      varying vec2 vUV;
      varying float vShade;
      varying float vBlockLight;
      varying vec3 vWorldPos;
      varying vec3 vNorm;
      varying float vWater;
      varying float vTime;
      varying float vFoliage;

      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0) + vec4(uOffset, 0.0);
        if (aWaterFlag > 0.5 && aWaterFlag < 1.5) {
          float edgeFade = clamp(min(min(wp.x, 160.0 - wp.x), min(wp.z, 160.0 - wp.z)) * 0.25, 0.0, 1.0);
          wp.y += (sin(wp.x * 1.4 + uTime * 2.3) * 0.035 + cos(wp.z * 1.6 + uTime * 1.9) * 0.035) * edgeFade;
        }
        if (aWindFlag > 0.05 && aWaterFlag < 0.5) {
          float sway = sin(uTime * 2.4 + wp.x * 1.1 + wp.z * 0.9) * 0.07 * aWindFlag;
          wp.x += sway;
          wp.z += cos(uTime * 1.9 + wp.z * 1.2) * 0.05 * aWindFlag;
        }
        vWorldPos = wp.xyz;
        vUV = aUV;
        vShade = aShade;
        vBlockLight = aBlockLight;
        vNorm = normalize(mat3(uModel) * aNorm);
        vWater = aWaterFlag;
        vTime = uTime;
        vFoliage = aWindFlag;
        gl_Position = uProj * uView * wp;
      }
    `;

    const worldFS = `
      ${FS_PREC}

      uniform sampler2D uAtlas;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uAmbientColor;
      uniform vec3 uFogColor;
      uniform vec3 uSkyTop;
      uniform vec3 uCamPos;
      uniform float uRainAmount;
      uniform float uUnderwater;
      uniform float uQuality;
      uniform float uMistFocus;

      varying vec2 vUV;
      varying float vShade;
      varying float vBlockLight;
      varying vec3 vWorldPos;
      varying vec3 vNorm;
      varying float vWater;
      varying float vTime;
      varying float vFoliage;

      void main() {
        vec2 uv = vUV;
        if (vWater > 3.5) {
          uv.y = floor(vUV.y * 16.0) / 16.0 + mod(vUV.y * 16.0 - vTime * 1.6, 1.0) / 16.0;
        } else if (vWater > 2.5) {
          uv.y -= vTime * 0.45;
        } else if (vWater > 0.5 && vWater < 1.5) {
          uv += vec2(sin(vTime * 0.7) * 0.002, cos(vTime * 0.6) * 0.002);
        } else if (vWater > 1.5) {
          uv += vec2(sin(vTime * 2.1 + vWorldPos.y * 3.0) * 0.004, cos(vTime * 1.7 + vWorldPos.x * 3.0) * 0.004);
        }

        vec4 tex = texture2D(uAtlas, uv);
        if (tex.a < 0.5 && vWater < 0.5) discard;

        // Animated Waterfall Cascade (white foam + misty aqua glow)
        if (vWater > 3.5) {
          float foam = 0.85 + 0.15 * sin(vTime * 8.0 + vWorldPos.y * 2.4);
          vec3 wfCol = mix(tex.rgb * (uAmbientColor + uSunColor * 0.55), vec3(0.86, 0.96, 1.0), 0.35) * foam;
          gl_FragColor = vec4(wfCol, 0.84);
          return;
        }

        // Lighthouse Warm Rotating Beam (soft tip fade + time-of-day brightness ramp)
        if (vWater > 2.5) {
          float tipFade = pow(clamp(vBlockLight, 0.0, 1.0), 1.65);
          float nightMix = smoothstep(0.32, -0.22, uSunDir.y);
          float pulse = 0.88 + 0.12 * sin(vTime * 3.0);
          vec3 beamCol = mix(vec3(1.0, 0.96, 0.78), vec3(1.45, 1.12, 0.46), nightMix) * pulse;
          float beamAlpha = mix(0.11, 0.44, nightMix) * tipFade;
          gl_FragColor = vec4(beamCol, beamAlpha);
          return;
        }

        // Nether portal glowing purple override
        if (vWater > 1.5) {
          float pulse = 0.85 + 0.15 * sin(vTime * 4.5 + vWorldPos.y * 2.0);
          gl_FragColor = vec4(tex.rgb * vec3(1.15, 0.85, 1.35) * pulse, 0.82);
          return;
        }

        vec3 nNorm = normalize(vNorm);
        // Micro-Relief Procedural Normal Bump (softens in dreamy aurora mist, sharpens crisp on zoom)
        if (uQuality > 0.5 && vWater < 0.5) {
          vec2 tileMin = floor(vUV * 16.0) / 16.0 + vec2(0.0016);
          vec2 tileMax = tileMin + vec2(1.0 / 16.0 - 0.0032);
          float eps = 1.0 / 256.0;
          float lumC = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
          float lumX = dot(texture2D(uAtlas, clamp(uv + vec2(eps, 0.0), tileMin, tileMax)).rgb, vec3(0.299, 0.587, 0.114));
          float lumY = dot(texture2D(uAtlas, clamp(uv + vec2(0.0, eps), tileMin, tileMax)).rgb, vec3(0.299, 0.587, 0.114));
          float bumpGain = mix(2.1, 1.35, uMistFocus);
          float gx = (lumC - lumX) * bumpGain;
          float gy = (lumC - lumY) * bumpGain;
          if (abs(nNorm.y) > 0.7) nNorm = normalize(nNorm + vec3(gx, 0.0, gy));
          else if (abs(nNorm.z) > 0.7) nNorm = normalize(nNorm + vec3(gx, -gy, 0.0));
          else nNorm = normalize(nNorm + vec3(0.0, -gy, gx));
        }
        float ndl = max(dot(nNorm, normalize(uSunDir)), 0.0);
        float hemi = nNorm.y * 0.5 + 0.5;
        vec3 skyLit = uAmbientColor * mix(vec3(0.84, 0.90, 0.80), vec3(1.08, 1.14, 1.20), hemi) + uSunColor * (ndl * 0.82);
        vec3 litColor = tex.rgb * skyLit * vShade;

        // Vibrant World-Space Biome Tinting, Dappled Forest Light & Micro-Specular Sheen
        vec3 viewDir = normalize(uCamPos - vWorldPos);
        if (vWater < 0.5) {
          float macroVar = 0.93 + 0.08 * (sin(vWorldPos.x * 0.19) * cos(vWorldPos.z * 0.21) + 0.5 * sin((vWorldPos.x - vWorldPos.z) * 0.11));
          litColor *= macroVar;
          if (vWorldPos.y > 9.0 && vWorldPos.y < 19.0 && uSunDir.y > 0.12) {
            float dapple = 0.91 + 0.16 * smoothstep(0.15, 0.88, sin(vWorldPos.x * 0.95 + vTime * 0.42) * cos(vWorldPos.z * 1.05 - vTime * 0.36));
            litColor *= mix(1.0, dapple, 0.68);
          }
          if (uQuality > 0.5 && uSunDir.y > 0.05) {
            vec3 Hsurf = normalize(normalize(uSunDir) + viewDir);
            float microSpec = pow(max(dot(nNorm, Hsurf), 0.0), 26.0) * (1.0 - uRainAmount * 0.7);
            litColor += uSunColor * microSpec * 0.14;
          }
          float luma = dot(litColor, vec3(0.299, 0.587, 0.114));
          litColor = mix(vec3(luma), litColor, 1.12);
        }

        // Subsurface Golden-Emerald Leaf & Vine Translucency (Enhanced mode)
        if (uQuality > 0.5 && vFoliage > 0.12 && vWater < 0.5) {
          float sunBack = pow(max(dot(-viewDir, normalize(uSunDir)), 0.0), 2.6);
          float rimGlow = pow(1.0 - abs(dot(normalize(vNorm), viewDir)), 2.0) * 0.35;
          litColor += tex.rgb * uSunColor * vec3(0.45, 0.62, 0.25) * (sunBack * 0.85 + rimGlow);
        }

        // Colored Point Lights & Selective Emissive Bloom (radiant at Sunset & Night!)
        float flicker = 0.94 + 0.06 * sin(vTime * 9.0 + vWorldPos.x * 2.1 + vWorldPos.z * 1.7);
        float blRaw = clamp(vBlockLight, 0.0, 1.0);
        float nightBoost = smoothstep(0.32, -0.22, uSunDir.y);
        float bl = blRaw > 0.001 ? pow(blRaw, 1.32) * flicker * (1.0 + 0.58 * nightBoost) : 0.0;
        vec3 ptCol = vec3(1.36, 0.84, 0.30);
        if (vWorldPos.x < 54.0 && vWorldPos.z > 74.0 && vWorldPos.z < 90.0) {
          ptCol = vec3(0.96, 0.44, 1.40);
        } else if (vWorldPos.x > 102.0 || vWorldPos.y > 28.0) {
          ptCol = vec3(0.32, 1.18, 1.24);
        }
        vec3 torchGlow = tex.rgb * ptCol * (bl * 1.35);
        float bloom = blRaw > 0.65 ? pow((blRaw - 0.65) / 0.35, 1.8) * (0.20 + 0.42 * nightBoost) : 0.0;
        litColor = max(litColor, torchGlow * 0.90) + torchGlow * 0.40 + ptCol * bloom;

        // Water depth absorption & FPS-guarded underwater caustics
        if (vWater < 0.5 && vWorldPos.y < 8.86 && uUnderwater < 0.5) {
          float waterDepth = clamp(8.86 - vWorldPos.y, 0.0, 6.5);
          if (uQuality > 0.5 && waterDepth < 4.8 && uSunDir.y > 0.05) {
            float cWave = sin(vWorldPos.x * 1.9 + vTime * 2.2 + sin(vWorldPos.z * 1.4 - vTime * 1.5))
                        + cos(vWorldPos.z * 2.1 - vTime * 1.8 + sin(vWorldPos.x * 1.3 + vTime * 1.3));
            float caustic = smoothstep(1.05, 1.95, cWave) * (1.0 - waterDepth / 5.0) * clamp(uSunDir.y * 1.6, 0.0, 1.0);
            litColor += uSunColor * vec3(0.30, 0.48, 0.44) * caustic;
          }
          vec3 deepSeaCol = vec3(0.05, 0.24, 0.34) * max(uAmbientColor * 2.0, vec3(0.18));
          litColor = mix(litColor, deepSeaCol, clamp(waterDepth * 0.16, 0.0, 0.84));
        }

        // Reflective Water Shader (Emerald-Turquoise + Ripples + Fresnel Sky Reflection)
        if (vWater > 0.5 && vWater < 1.5) {
          vec3 wNorm = vec3(0.0, 1.0, 0.0);
          if (uQuality > 0.5) {
            float rx = sin(vWorldPos.x * 2.2 + vTime * 2.5 + vWorldPos.z * 0.9) * 0.048
                     + cos(vWorldPos.x * 4.3 - vTime * 1.9) * 0.018;
            float rz = cos(vWorldPos.z * 2.5 - vTime * 2.1 + vWorldPos.x * 0.8) * 0.048
                     + sin(vWorldPos.z * 4.1 + vTime * 1.7) * 0.018;
            wNorm = normalize(vec3(rx, 1.0, rz));
            float fresnel = pow(1.0 - max(dot(wNorm, viewDir), 0.0), 2.7);
            vec3 skyRefl = mix(uFogColor, uSkyTop, 0.38);
            litColor = mix(litColor, skyRefl, fresnel * 0.64 * (1.0 - uRainAmount * 0.45));
          } else {
            float fresnel = pow(1.0 - max(dot(wNorm, viewDir), 0.0), 3.2);
            litColor = mix(litColor, uFogColor, fresnel * 0.35);
          }
          vec3 H = normalize(normalize(uSunDir) + viewDir);
          float specDot = max(dot(wNorm, H), 0.0);
          float spec = specDot > 0.001 ? pow(specDot, uQuality > 0.5 ? 72.0 : 48.0) : 0.0;
          litColor += uSunColor * spec * (uQuality > 0.5 ? 0.78 : 0.55) * (1.0 - uRainAmount * 0.75);
          if (vFoliage > 0.2) {
            float foamWave = smoothstep(0.28, 0.86, sin(vWorldPos.x * 3.1 + vWorldPos.z * 2.7 + vTime * 2.4) * 0.5 + 0.5);
            float nightBio = smoothstep(0.18, -0.15, uSunDir.y);
            vec3 dayFoam = vec3(0.92, 0.98, 1.0) * max(uAmbientColor * 2.1, vec3(0.55));
            vec3 bioFoam = vec3(0.16, 0.96, 0.92);
            litColor = mix(litColor, mix(dayFoam, bioFoam, nightBio * 0.85), vFoliage * foamWave * (0.64 + nightBio * 0.26));
          }
          // River current foam streaks heading south toward the cove
          if (vWorldPos.x > 62.0 && vWorldPos.x < 86.0 && vWorldPos.z > 62.0 && vWorldPos.z < 114.0) {
            float streak = smoothstep(0.62, 0.95, sin(vWorldPos.z * 2.1 - vTime * 3.8 + sin(vWorldPos.x * 1.6)) * 0.5 + 0.5);
            litColor = mix(litColor, vec3(0.86, 0.96, 0.98) * max(uAmbientColor * 1.8, vec3(0.45)), streak * 0.34);
          }
          // Twin Waterfall concentric splash foam rings
          float dw1 = length(vWorldPos.xz - vec2(67.5, 60.0));
          float dw2 = length(vWorldPos.xz - vec2(109.5, 59.5));
          float wSplash = max(
            smoothstep(4.6, 0.4, dw1) * smoothstep(0.35, 0.92, sin(dw1 * 4.4 - vTime * 6.5) * 0.5 + 0.5),
            smoothstep(4.4, 0.4, dw2) * smoothstep(0.35, 0.92, sin(dw2 * 4.4 - vTime * 6.5) * 0.5 + 0.5)
          );
          if (wSplash > 0.01) {
            litColor = mix(litColor, vec3(0.92, 0.98, 1.0) * max(uAmbientColor * 2.0, vec3(0.55)), wSplash * 0.72);
          }
        }

        // Faint, luminous Aurora-Mist Veil + Thin Sunlight Shafts (keeps island crisp & vibrant)
        float dist = length(uCamPos - vWorldPos);
        float fogStart = mix(mix(82.0, 58.0, uMistFocus), 3.5, uUnderwater);
        float fogSpan  = mix(mix(165.0, 128.0, uMistFocus), 28.0, uUnderwater);
        float horizonFog = clamp((dist - fogStart) / fogSpan, 0.0, 1.0);
        float valleyWisp = 0.55 + 0.45 * sin(vWorldPos.x * 0.13 + vTime * 0.26) * cos(vWorldPos.z * 0.11 - vTime * 0.20);
        float valleyMist = smoothstep(16.0, 8.8, vWorldPos.y) * smoothstep(26.0, 74.0, dist) * valleyWisp * (0.09 + 0.10 * uMistFocus) * (1.0 - uUnderwater);
        float mtnWisp = 0.70 + 0.30 * sin(vWorldPos.x * 0.09 - vTime * 0.18 + vWorldPos.y * 0.15);
        float mountainMist = smoothstep(21.0, 40.0, vWorldPos.y) * smoothstep(22.0, 68.0, dist) * mtnWisp * (0.12 + 0.12 * uMistFocus) * (1.0 - uUnderwater);
        float auroraVeil = uMistFocus * 0.11 * smoothstep(20.0, 72.0, dist) * (0.65 + 0.35 * sin(vWorldPos.x * 0.07 + vTime * 0.28)) * (1.0 - uUnderwater);
        float fogFactor = clamp(max(horizonFog, max(auroraVeil, max(mountainMist, valleyMist))), 0.0, 1.0);

        float aurWave = 0.5 + 0.5 * sin(vWorldPos.x * 0.055 + vWorldPos.z * 0.035 + vTime * 0.32);
        vec3 aurTint = mix(vec3(0.58, 0.92, 0.88), vec3(0.84, 0.78, 0.98), aurWave);
        vec3 baseMist = mix(uFogColor, vec3(0.86, 0.93, 0.98), clamp((mountainMist + valleyMist) * 1.15, 0.0, 0.38));
        vec3 mistCol = mix(baseMist, mix(baseMist, aurTint, 0.45), uMistFocus * 0.42);
        vec3 fogCol = mix(mistCol, vec3(0.07, 0.26, 0.46), uUnderwater);
        if (uUnderwater < 0.5 && uSunDir.y > -0.05) {
          float sunHalo = pow(max(dot(-viewDir, normalize(uSunDir)), 0.0), 4.0);
          float thinBeam = smoothstep(0.42, 0.95, sin(vWorldPos.x * 0.28 - vWorldPos.y * 0.44 + vTime * 0.32) * 0.5 + 0.5);
          fogCol += uSunColor * vec3(0.20, 0.18, 0.11) * (sunHalo * (0.45 + 0.35 * uMistFocus) + thinBeam * 0.15 * uMistFocus) * (1.0 - uRainAmount * 0.75);
        }
        vec3 finalRGB = mix(litColor, fogCol, fogFactor);
        // Smooth exponential ocean horizon fade matched to sky color (FogExp2-style, zero hard line)
        float oceanExpFog = 1.0 - exp(-pow(max(0.0, dist - 78.0) / 96.0, 2.0));
        finalRGB = mix(finalRGB, uFogColor, clamp(oceanExpFog * (1.0 - uUnderwater), 0.0, 1.0));
        if (uUnderwater > 0.5 && vWater < 0.5) {
          finalRGB = mix(finalRGB, finalRGB * vec3(0.62, 0.84, 1.10), 0.55);
        }

        float alpha = (vWater > 0.5 ? 0.68 : 1.0);
        gl_FragColor = vec4(finalRGB, alpha);
      }
    `;

    // Sky dome + square Sun/Moon shader
    const skyVS = `
      attribute vec2 aPos;
      varying vec2 vScreen;
      void main() {
        vScreen = aPos;
        gl_Position = vec4(aPos, 0.9999, 1.0);
      }
    `;
    const skyFS = `
      ${FS_PREC}
      varying vec2 vScreen;
      uniform mat4 uInvProjView;
      uniform vec3 uCamPos;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunDir;
      uniform float uNightAmount;
      uniform float uRainAmount;
      uniform float uUnderwater;
      uniform float uQuality;
      uniform float uTime;
      uniform float uMistFocus;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float skyNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec4 worldFar = uInvProjView * vec4(vScreen, 1.0, 1.0);
        vec3 dir = normalize(worldFar.xyz / worldFar.w - uCamPos);

        float h = clamp(dir.y * 1.35 + 0.15, 0.0, 1.0);
        vec3 sky = mix(uSkyHorizon, uSkyTop, h > 0.0001 ? pow(h, 0.72) : 0.0);

        // Square Minecraft Sun (dimmed by rain)
        vec3 sDir = normalize(uSunDir);
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), sDir + vec3(0.001, 0.0, 0.0)));
        vec3 up = cross(sDir, right);
        float sunVis = 1.0 - uRainAmount * 0.88;
        if (dot(dir, sDir) > 0.0 && sunVis > 0.05) {
          float sx = abs(dot(dir - sDir, right));
          float sy = abs(dot(dir - sDir, up));
          if (sx < 0.085 && sy < 0.085) {
            vec3 sunCol = mix(vec3(1.0, 0.96, 0.72), vec3(0.95, 0.55, 0.25), clamp(1.0 - sDir.y * 2.5, 0.0, 1.0));
            sky = mix(sky, sunCol, sunVis);
          } else if (sx < 0.15 && sy < 0.15) {
            sky += vec3(0.28, 0.20, 0.08) * (1.0 - max(sx, sy) / 0.15) * sunVis;
          }
        }
        if (sunVis > 0.08 && sDir.y > 0.0) {
          float sunGlow = pow(max(dot(dir, sDir), 0.0), 4.2);
          float thinShafts = smoothstep(0.32, 0.96, sin((dir.x * 20.0 - dir.y * 13.0) + uTime * 0.28) * 0.5 + 0.5);
          sky += vec3(0.36, 0.38, 0.24) * sunGlow * (0.35 + 0.75 * thinShafts) * sunVis * clamp(1.0 - dir.y * 1.3, 0.0, 1.0) * (0.55 + 0.65 * uMistFocus);
        }

        // High Atmospheric Sky Rainbow curving gently behind the mountains & ocean mist
        if (sDir.y > 0.08 && uRainAmount < 0.65 && uNightAmount < 0.3 && dir.y > 0.02 && dir.z < -0.08) {
          float rbR = length(vec2(dir.x - 0.16, dir.y - 0.02));
          float band = (rbR - 0.38) / 0.065;
          if (band > 0.0 && band < 1.0) {
            float arcMask = sin(band * 3.14159) * smoothstep(0.02, 0.16, dir.y) * smoothstep(-0.08, -0.35, dir.z);
            vec3 rbSpec = 0.5 + 0.5 * cos(6.28318 * (band * 0.80 + vec3(0.0, 0.33, 0.67)));
            float rbAlpha = arcMask * (1.0 - uNightAmount) * clamp((sDir.y - 0.08) * 3.0, 0.0, 1.0) * 0.22;
            sky = mix(sky, rbSpec, rbAlpha);
          }
        }

        // Soft Drifting Atmospheric Sky Clouds (zero geometry cost)
        if (dir.y > 0.03) {
          vec2 cUV = dir.xz / (dir.y + 0.16) * 1.4 + vec2(uTime * 0.014, uTime * 0.005);
          float cn = skyNoise(cUV) * 0.65 + skyNoise(cUV * 2.2 - vec2(uTime * 0.008)) * 0.35;
          float cMask = smoothstep(0.56 - uRainAmount * 0.14, 0.86, cn) * smoothstep(0.03, 0.24, dir.y) * smoothstep(0.95, 0.35, dir.y);
          vec3 dayCloud = mix(vec3(0.86, 0.92, 0.98), vec3(1.0, 0.93, 0.82), clamp(dot(dir, sDir) * 0.5 + 0.5, 0.0, 1.0));
          vec3 cloudCol = mix(dayCloud, vec3(0.18, 0.24, 0.38), uNightAmount);
          sky = mix(sky, cloudCol, cMask * (0.48 - uNightAmount * 0.24));
        }

        // Distant Misty Horizon Archipelago Silhouettes
        if (dir.y > -0.005 && dir.y < 0.075) {
          float az = atan(dir.z, dir.x + 0.0001);
          float silH = 0.034 * max(0.0, sin(az * 5.0 + 0.8) * 0.6 + cos(az * 9.0 - 0.4) * 0.4);
          if (dir.y < silH) {
            float silFade = smoothstep(silH, 0.0, dir.y);
            vec3 silCol = mix(uSkyHorizon, vec3(0.32, 0.45, 0.56), 0.32);
            sky = mix(sky, silCol, silFade * 0.55);
          }
        }

        // Square Minecraft Moon + twinkling stars at night
        vec3 mDir = -sDir;
        float starVis = uNightAmount * (1.0 - uRainAmount * 0.9);
        if (dot(dir, mDir) > 0.0 && starVis > 0.05) {
          float mx = abs(dot(dir - mDir, right));
          float my = abs(dot(dir - mDir, up));
          if (mx < 0.065 && my < 0.065) sky = mix(sky, vec3(0.92, 0.95, 1.0), starVis);
        }
        if (starVis > 0.05 && dir.y > 0.02) {
          vec2 grid = floor(dir.xz / max(0.12, dir.y) * 28.0);
          float star = hash(grid);
          if (star > 0.986) sky += vec3(0.85, 0.9, 1.0) * starVis * (0.45 + 0.55 * (star - 0.986) / 0.014);
        }
        // Faint Aurora-Mist Curtains (delicate shimmer when zoomed out, full radiance at Night)
        float aurStrength = max(uNightAmount, uMistFocus * 0.32);
        if (aurStrength > 0.04 && dir.y > 0.02 && uRainAmount < 0.75) {
          float aurBand = smoothstep(0.18, 0.88, sin(dir.x * 6.8 + sin(dir.z * 4.2 + uTime * 0.24) + uTime * 0.38) * 0.5 + 0.5);
          float aurArc = smoothstep(0.02, 0.28, dir.y) * smoothstep(0.82, 0.22, dir.y);
          vec3 nightAur = mix(vec3(0.10, 0.76, 0.56), vec3(0.48, 0.28, 0.84), 0.5 + 0.5 * sin(dir.x * 3.8 + uTime * 0.3));
          vec3 dayAur = mix(vec3(0.36, 0.88, 0.80), vec3(0.76, 0.60, 0.96), 0.5 + 0.5 * sin(dir.x * 3.2 - uTime * 0.22));
          vec3 aurCol = mix(dayAur, nightAur, uNightAmount);
          sky += aurCol * aurBand * aurArc * aurStrength * (1.0 - uRainAmount * 0.8) * mix(0.16, 0.44, uNightAmount);
        }

        if (uUnderwater > 0.5) {
          sky = mix(vec3(0.05, 0.17, 0.42), vec3(0.09, 0.28, 0.62), clamp(dir.y * 0.5 + 0.5, 0.0, 1.0));
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `;

    // Particle Shader (square Minecraft pixels for embers, smoke, portal sparkles)
    const partVS = `
      attribute vec3 aPos;
      attribute vec4 aColor;
      attribute float aSize;
      uniform mat4 uProj;
      uniform mat4 uView;
      uniform float uPixelRatio;
      varying vec4 vColor;
      void main() {
        vec4 vp = uView * vec4(aPos, 1.0);
        gl_Position = uProj * vp;
        gl_PointSize = clamp(aSize * uPixelRatio / max(0.8, -vp.z), 2.0, 26.0);
        vColor = aColor;
      }
    `;
    const partFS = `
      ${FS_PREC}
      varying vec4 vColor;
      void main() {
        gl_FragColor = vColor;
      }
    `;

    // Rain Streak Shader
    const rainVS = `
      attribute vec3 aPos;
      uniform mat4 uProj;
      uniform mat4 uView;
      void main() {
        gl_Position = uProj * uView * vec4(aPos, 1.0);
      }
    `;
    const rainFS = `
      ${FS_PREC}
      void main() {
        gl_FragColor = vec4(0.68, 0.80, 0.96, 0.42);
      }
    `;

    const worldProg = createProgram(worldVS, worldFS);
    const skyProg = createProgram(skyVS, skyFS);
    const partProg = createProgram(partVS, partFS);
    const rainProg = createProgram(rainVS, rainFS);

    const isMobileEnv = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    // Upload 256x256 procedural texture atlas
    const atlasCanvas = createTextureAtlas();
    const atlasTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // Build terrain & upload batches
    generateIsland();
    const meshes = buildWorldMeshes(gl);

    // Fullscreen quad for sky
    const skyQuad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, skyQuad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    // =========================================================================
    // 6. MATRIX MATH, MOBS, PARTICLES, RAIN, CAMERA & WALK MODE
    // =========================================================================
    const IDENTITY_MAT = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);

    function mat4Transform(tx: number, ty: number, tz: number, rx = 0, ry = 0, rz = 0) {
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);
      // Y * X * Z rotation + translation
      return new Float32Array([
        cy * cz + sy * sx * sz,   cx * sz,  -sy * cz + cy * sx * sz, 0,
        -cy * sz + sy * sx * cz,  cx * cz,   sy * sz + cy * sx * cz, 0,
        sy * cx,                 -sx,        cy * cx,                0,
        tx,                       ty,        tz,                     1
      ]);
    }

    function mat4Perspective(fovRad: number, aspect: number, near: number, far: number) {
      const f = 1.0 / Math.tan(fovRad / 2);
      const nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0,
      ]);
    }

    function mat4LookAt(eye: number[], target: number[], up: number[]) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      return new Float32Array([
        xx, yx, zx, 0,
        xy, yy, zy, 0,
        xz, yz, zz, 0,
        -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
        -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
        -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
        1,
      ]);
    }

    function mat4Mul(a: Float32Array, b: Float32Array) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return out;
    }

    function mat4Invert(m: Float32Array) {
      const inv = new Float32Array(16);
      inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
      inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
      inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
      inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
      inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
      inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
      inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
      inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
      inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
      inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
      inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
      inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
      inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
      inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
      inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
      inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
      let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
      det = det ? 1.0 / det : 1.0;
      for (let i = 0; i < 16; i++) inv[i] *= det;
      return inv;
    }

    // Terrain ground height helper for mobs & walking player
    function getSurfaceY(x: number, z: number) {
      const ix = Math.floor(x), iz = Math.floor(z);
      for (let y = WY - 2; y >= 1; y--) {
        const b = getB(ix, y, iz);
        if (isSolid(b)) return y + 1;
      }
      return 3;
    }

    // Animated Land Mobs (Sheep & Pig)
    const mobRng = mulberry32(777);
    const landMobs = [
      { kind: "sheep", x: 74.5, z: 90.5, y: 12, yaw: 0.4, phase: 0, walkTime: 1.5, pauseTime: 0 },
      { kind: "sheep", x: 94.5, z: 89.5, y: 12, yaw: 2.1, phase: 1.7, walkTime: 2.2, pauseTime: 0 },
      { kind: "pig",   x: 56.5, z: 88.5, y: 12, yaw: -1.1, phase: 0.8, walkTime: 1.8, pauseTime: 0 },
      { kind: "sheep", x: 42.5, z: 82.5, y: 13, yaw: 1.3, phase: 2.9, walkTime: 1.6, pauseTime: 0 },
    ];
    for (const m of landMobs) {
      let sy = getSurfaceY(m.x, m.z);
      let sb = getB(Math.floor(m.x), sy - 1, Math.floor(m.z));
      if (sb !== B.GRASS && sb !== B.MOSS && sb !== B.SAND) {
        outer: for (let r = 1; r <= 8; r++) {
          for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
              const cx = Math.floor(m.x) + dx + 0.5;
              const cz = Math.floor(m.z) + dz + 0.5;
              const cy = getSurfaceY(cx, cz);
              const cb = getB(Math.floor(cx), cy - 1, Math.floor(cz));
              if ((cb === B.GRASS || cb === B.MOSS || cb === B.SAND) && getB(Math.floor(cx), cy, Math.floor(cz)) !== B.WATER) {
                m.x = cx; m.z = cz; sy = cy; break outer;
              }
            }
          }
        }
      }
      m.y = sy;
    }

    function updateLandMobs(dt: number, _t: number) {
      for (const m of landMobs) {
        if (m.pauseTime > 0) {
          m.pauseTime -= dt;
          if (m.pauseTime <= 0) {
            m.yaw += (mobRng() - 0.5) * 2.6;
            m.walkTime = 1.4 + mobRng() * 2.4;
          }
          continue;
        }
        m.walkTime -= dt;
        if (m.walkTime <= 0) {
          m.pauseTime = 0.8 + mobRng() * 1.8;
          continue;
        }
        const speed = 1.15;
        const nx = m.x + Math.sin(m.yaw) * speed * dt;
        const nz = m.z + Math.cos(m.yaw) * speed * dt;
        const ny = getSurfaceY(nx, nz);
        const curBlock = getB(Math.floor(nx), ny - 1, Math.floor(nz));
        const aboveBlock = getB(Math.floor(nx), ny, Math.floor(nz));
        const valid =
          nx > 26 && nx < 134 && nz > 64 && nz < 110 &&
          (curBlock === B.GRASS || curBlock === B.MOSS || curBlock === B.PODZOL || curBlock === B.SAND || curBlock === B.OAK_PLANKS) &&
          aboveBlock !== B.WATER && Math.abs(ny - m.y) <= 1.05;

        if (valid) {
          m.x = nx;
          m.z = nz;
          m.y += (ny - m.y) * Math.min(1, dt * 12);
          m.phase += dt * 7.5;
        } else {
          m.yaw += 1.4 + mobRng() * 1.4;
          m.pauseTime = 0.25 + mobRng() * 0.45;
        }
      }
    }

    // Underwater Fish & Squid across wider southern crescent beach, pier shallows & coral atoll
    const swimmers = [
      { kind: "fish", cx: 80, cz: 116, r: 3.6, y: 7.4, speed: 0.70, phase: 0.0 },
      { kind: "fish", cx: 79, cz: 119, r: 2.8, y: 7.3, speed: -0.78, phase: 1.4 },
      { kind: "fish", cx: 87, cz: 115, r: 3.8, y: 6.4, speed: -0.68, phase: 1.8 },
      { kind: "fish", cx: 68, cz: 66, r: 2.4, y: 7.0, speed: 0.65, phase: 3.1 },
      { kind: "fish", cx: 95, cz: 117, r: 3.8, y: 6.8, speed: 0.72, phase: 4.2 },
      { kind: "squid", cx: 64, cz: 120, r: 4.2, y: 5.8, speed: 0.28, phase: 0.7 },
      { kind: "squid", cx: 100, cz: 118, r: 3.6, y: 5.6, speed: -0.25, phase: 2.6 },
    ];

    // Soaring Island Birds & Mountain Peak Seagulls
    const birds = [
      { cx: 80, cy: 42, cz: 47, rx: 14, rz: 10, speed: 0.55, phase: 0.4 },
      { cx: 77, cy: 40, cz: 49, rx: 11, rz: 9,  speed: -0.62, phase: 2.5 },
      { cx: 80, cy: 33, cz: 74, rx: 30, rz: 22, speed: 0.42, phase: 0.0 },
      { cx: 80, cy: 35, cz: 70, rx: 34, rz: 24, speed: 0.38, phase: 0.7 },
      { cx: 56, cy: 25, cz: 78, rx: 16, rz: 13, speed: -0.50, phase: 1.9 },
      { cx: 102, cy: 26, cz: 80, rx: 17, rz: 14, speed: 0.46, phase: 2.8 },
      { cx: 80, cy: 19, cz: 114, rx: 22, rz: 10, speed: 0.56, phase: 3.7 },
      { cx: 48, cy: 29, cz: 58, rx: 14, rz: 11, speed: -0.48, phase: 4.4 },
      { cx: 112, cy: 28, cz: 60, rx: 15, rz: 11, speed: 0.45, phase: 5.1 },
    ];

    // Friendly Explorer NPCs with glowing lanterns beside each landmark
    const npcs = [
      { x: 47.5, z: 84.5, yaw: 0.55, phase: 0.2 },
      { x: 46.2, z: 57.5, yaw: -0.8, phase: 1.4 },
      { x: 82.0, z: 83.5, yaw: -0.3, phase: 2.5 },
      { x: 103.5, z: 83.5, yaw: -0.9, phase: 3.7 },
      { x: 110.2, z: 96.2, yaw: 0.65, phase: 4.9 },
    ].map((n) => ({ ...n, y: getSurfaceY(n.x, n.z) }));

    // 5 Hidden Emerald Relics for Walk Mode Quest (saved in localStorage)
    const relicCoords: [number, number, number][] = [
      [80.5, 10.6, 60.0],  // Inside Glowing Amethyst Cave
      [44.0, 31.2, 57.0],  // Watchtower Summit
      [80.5, 31.2, 51.0],  // Mountain Summit Overlook Balcony
      [38.5, 13.8, 80.5],  // Cherry Blossom Grove
      [79.5, 10.6, 121.5], // South Pier Bow
    ];
    let savedRelicIds: number[] = [];
    try {
      const rawR = window.localStorage.getItem("hacktonix_relics");
      if (rawR) savedRelicIds = JSON.parse(rawR);
    } catch { /* ignore */ }
    const relics = relicCoords.map((pos, id) => ({
      id,
      x: pos[0],
      y: id === 0 ? 10.4 : getSurfaceY(pos[0], pos[2]) + 1.1,
      z: pos[2],
      collected: savedRelicIds.includes(id),
    }));
    callbacks.onRelicCount?.(relics.filter((r) => r.collected).length, relics.length, false);

    // Player-Placed Custom Glow Blocks (persisted in localStorage, max 24)
    interface CustomBlock { x: number; y: number; z: number; kind: number; }
    let customBlocks: CustomBlock[] = [];
    try {
      const rawB = window.localStorage.getItem("hacktonix_custom_blocks");
      if (rawB) customBlocks = JSON.parse(rawB);
    } catch { /* ignore */ }
    callbacks.onCustomBlockCount?.(customBlocks.length);

    // Bees buzzing near meadow flowers
    const beeAnchors = flowerPositions.length ? flowerPositions.slice(0, 4) : [[52.5, 13.2, 57.5], [64.5, 13.5, 58.5], [48.5, 14.5, 55.5]];
    const bees = beeAnchors.map((anc, i) => ({
      ax: anc[0], ay: anc[1] + 0.55, az: anc[2], phase: i * 2.1, r: 1.4 + i * 0.35
    }));

    // Particle System (embers, smoke, portal sparkles, fireworks)
    const MAX_PARTICLES = isMobileEnv ? 220 : 400;
    interface Particle { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; maxLife: number; r: number; g: number; b: number; a: number; size: number; grav?: number; }
    interface FireworkRocket { x: number; y: number; z: number; vy: number; color: [number, number, number]; fuse: number; delay: number; launched: boolean; }
    const particles: Particle[] = [];
    const fireworks: FireworkRocket[] = [];
    const partPosArr = new Float32Array(MAX_PARTICLES * 3);
    const partColArr = new Float32Array(MAX_PARTICLES * 4);
    const partSizeArr = new Float32Array(MAX_PARTICLES);
    const partPosBuf = gl.createBuffer();
    const partColBuf = gl.createBuffer();
    const partSizeBuf = gl.createBuffer();
    let partAccum = 0;

    function spawnParticle(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, r: number, g: number, b: number, a: number, size: number, grav = 0) {
      if (particles.length >= MAX_PARTICLES) return;
      particles.push({ x, y, z, vx, vy, vz, life, maxLife: life, r, g, b, a, size, grav });
    }

    function launchFireworks(count = 6) {
      const palette: [number, number, number][] = [
        [1.0, 0.85, 0.25],
        [0.35, 0.95, 0.45],
        [0.35, 0.85, 1.0],
        [0.85, 0.35, 1.0],
        [1.0, 0.35, 0.45],
      ];
      for (let i = 0; i < count; i++) {
        fireworks.push({
          x: 66 + Math.random() * 28,
          y: 45,
          z: 44.0 + Math.random() * 4,
          vy: 12 + Math.random() * 4,
          color: palette[Math.floor(Math.random() * palette.length)],
          fuse: 0.72 + Math.random() * 0.35,
          delay: i * 0.22,
          launched: false,
        });
      }
    }

    function updateParticles(dt: number) {
      partAccum += dt;
      while (partAccum >= 0.045) {
        partAccum -= 0.045;
        // Campfire embers + smoke
        for (const [cx, cy, cz] of campfirePositions) {
          spawnParticle(cx + 0.35 + Math.random() * 0.3, cy + 0.35, cz + 0.35 + Math.random() * 0.3, (Math.random() - 0.5) * 0.25, 0.9 + Math.random() * 0.7, (Math.random() - 0.5) * 0.25, 0.9 + Math.random() * 0.6, 1.0, 0.55 + Math.random() * 0.35, 0.1, 0.95, 14);
          if (Math.random() < 0.7) {
            spawnParticle(cx + 0.3 + Math.random() * 0.4, cy + 0.5, cz + 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, 0.7 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, 2.2 + Math.random(), 0.45, 0.45, 0.48, 0.62, 22);
          }
        }
        // Torches
        for (const [tx, ty, tz] of torchPositions) {
          if (Math.random() < 0.38) {
            spawnParticle(tx + 0.45 + Math.random() * 0.1, ty + 0.68, tz + 0.45 + Math.random() * 0.1, (Math.random() - 0.5) * 0.12, 0.65, (Math.random() - 0.5) * 0.12, 0.65, 1.0, 0.68, 0.18, 0.9, 10);
          }
        }
        // Nether Portal purple sparkles
        for (const [px, py, pz] of portalPositions) {
          if (Math.random() < 0.26) {
            spawnParticle(px + Math.random(), py + Math.random(), pz + 0.2 + Math.random() * 0.6, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.45, 1.1, 0.78, 0.28, 1.0, 0.92, 12);
          }
        }
        // Waterfall Splash Mist & Rising Lagoon Spray Plumes
        for (const [wx, wy, wz] of waterfallPositions) {
          if (Math.random() < 0.52) {
            spawnParticle(wx + (Math.random() - 0.5) * 0.8, wy + Math.random() * 0.5, wz + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.65, 0.65 + Math.random() * 0.7, 0.4 + Math.random() * 0.5, 1.25, 0.88, 0.96, 1.0, 0.56, 26);
          }
        }
        // Extra rising white mist plume cluster at the far-right Eastern Waterfall base
        for (const [mx, my, mz] of [[109.5, 9.5, 56.5], [110.5, 9.6, 57.6], [109.8, 9.7, 58.8]]) {
          if (Math.random() < 0.62) {
            spawnParticle(mx + (Math.random() - 0.5) * 1.1, my + Math.random() * 0.6, mz + (Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.55, 1.05 + Math.random() * 0.85, (Math.random() - 0.5) * 0.55, 1.7 + Math.random() * 0.5, 0.94, 0.98, 1.0, 0.68, 30);
          }
        }
        // Slow-Drifting Cherry Blossom Petals in the Western Sakura Grove
        for (const [px, py, pz] of cherryPetalPositions) {
          if (Math.random() < 0.16) {
            spawnParticle(
              px + (Math.random() - 0.5) * 4.5,
              py + Math.random() * 1.4,
              pz + (Math.random() - 0.5) * 4.5,
              0.22 + (Math.random() - 0.5) * 0.25,
              -0.38 - Math.random() * 0.22,
              0.15 + (Math.random() - 0.5) * 0.25,
              3.2 + Math.random() * 1.4,
              1.0,
              0.68 + Math.random() * 0.14,
              0.84 + Math.random() * 0.10,
              0.88,
              12
            );
          }
        }
        // Sunset & Night Fireflies gently hovering ONLY along water edges
        if ((stateRef.current.timeMode === "night" || stateRef.current.timeMode === "sunset") && Math.random() < 0.22) {
          for (const [fx, fy, fz] of waterFireflyPositions) {
            if (Math.random() < 0.25) {
              spawnParticle(
                fx + (Math.random() - 0.5) * 2.4,
                fy + Math.random() * 1.2,
                fz + (Math.random() - 0.5) * 2.4,
                (Math.random() - 0.5) * 0.36,
                0.15 + (Math.random() - 0.5) * 0.24,
                (Math.random() - 0.5) * 0.36,
                1.8 + Math.random() * 1.2,
                0.88, 1.0, 0.42, 0.92, 11
              );
            }
          }
        }
        // Night Sky Lanterns gently rising over the Beach & Lagoon past Mount Hacktonix
        if (stateRef.current.timeMode === "night" && Math.random() < 0.14) {
          spawnParticle(
            62 + Math.random() * 36,
            11 + Math.random() * 2,
            92 + Math.random() * 20,
            (Math.random() - 0.5) * 0.28,
            0.95 + Math.random() * 0.55,
            -0.32 + (Math.random() - 0.5) * 0.22,
            8.5 + Math.random() * 3.5,
            1.0,
            0.66 + Math.random() * 0.18,
            0.22,
            0.96,
            24
          );
        }
        // Floating Sky Citadel Emerald/Amethyst Shrine Dust
        const skySporeSpots: [number, number, number, [number, number, number]][] = [
          [58.0, 45.6, 46.2, [0.35, 0.98, 0.62]],
          [102.0, 45.9, 46.2, [0.78, 0.42, 1.0]],
          [80.0, 46.4, 46.2, [1.0, 0.90, 0.52]],
        ];
        for (const [sx, sy, sz, col] of skySporeSpots) {
          if (Math.random() < 0.24) {
            spawnParticle(
              sx + (Math.random() - 0.5) * (sx === 80 ? 14 : 3.4),
              sy + (Math.random() - 0.5) * 1.6,
              sz + (Math.random() - 0.5) * 2.0,
              (Math.random() - 0.5) * 0.25,
              0.18 + Math.random() * 0.25,
              (Math.random() - 0.5) * 0.25,
              1.9 + Math.random(),
              col[0], col[1], col[2], 0.85, 11
            );
          }
        }
      }

      // Update Firework Rockets
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        if (fw.delay > 0) { fw.delay -= dt; continue; }
        if (!fw.launched) { fw.launched = true; sfx.fireworkLaunch(); }
        fw.y += fw.vy * dt;
        fw.fuse -= dt;
        spawnParticle(fw.x, fw.y, fw.z, (Math.random() - 0.5) * 0.4, -1.2, (Math.random() - 0.5) * 0.4, 0.35, 1.0, 0.9, 0.5, 0.95, 12);
        if (fw.fuse <= 0) {
          sfx.fireworkBurst();
          for (let s = 0; s < 38; s++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const spd = 3.2 + Math.random() * 4.4;
            spawnParticle(
              fw.x, fw.y, fw.z,
              Math.sin(phi) * Math.cos(theta) * spd,
              Math.cos(phi) * spd,
              Math.sin(phi) * Math.sin(theta) * spd,
              1.15 + Math.random() * 0.45,
              fw.color[0], fw.color[1], fw.color[2], 1.0, 18, 4.2
            );
          }
          fireworks.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        if (p.grav) p.vy -= p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const fade = Math.max(0, p.life / p.maxLife);
        partPosArr[i * 3] = p.x;
        partPosArr[i * 3 + 1] = p.y;
        partPosArr[i * 3 + 2] = p.z;
        partColArr[i * 4] = p.r;
        partColArr[i * 4 + 1] = p.g;
        partColArr[i * 4 + 2] = p.b;
        partColArr[i * 4 + 3] = p.a * fade;
        partSizeArr[i] = p.size * (0.7 + 0.3 * fade);
      }
    }

    // Rain Streak Buffers (180 on mobile, 480 on desktop)
    const RAIN_COUNT = isMobileEnv ? 180 : 480;
    const rainDrops = Array.from({ length: RAIN_COUNT }, () => ({
      ox: (Math.random() - 0.5) * 38,
      oy: Math.random() * 26,
      oz: (Math.random() - 0.5) * 38,
      spd: 17 + Math.random() * 7,
    }));
    const rainVerts = new Float32Array(RAIN_COUNT * 6);
    const rainBuf = gl.createBuffer();

    

  const camPresets: Record<CamPresetKey, { yaw: number; pitch: number; dist: number; target: [number, number, number] }> = {
    overview: { yaw: 0.05, pitch: 0.34, dist: 94, target: [80.0, 21.0, 78.0] },
    sign:     { yaw: 0.04, pitch: 0.11, dist: 50, target: [80.0, 45.2, 46.0] },
    cove:     { yaw: 0.32, pitch: 0.30, dist: 28, target: [80.0, 10.5, 114.0] },
    cave:     { yaw: 0.72, pitch: 0.28, dist: 24, target: [112.0, 12.0, 95.0] },
    tower:    { yaw: 2.35, pitch: 0.28, dist: 25, target: [44.0, 25.5, 57.0] },
    portal:   { yaw: -2.20, pitch: 0.30, dist: 22, target: [45.5, 13.5, 82.5] },
    farm:     { yaw: 0.65, pitch: 0.34, dist: 24, target: [101.5, 13.5, 82.5] },
    camp:     { yaw: 0.42, pitch: 0.32, dist: 24, target: [80.0, 13.5, 82.5] },
  };

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  // Start right in front of the HACKTONIX mountain summit and orbit immediately
  const cam = { ...camPresets.sign, target: [...camPresets.sign.target] as [number, number, number] };
  const camGoal = { ...camPresets.overview, target: [...camPresets.overview.target] as [number, number, number] };
  let rainBlend = 0;
  let cycleAngle = 0.9;
  let tourTime = 0;

  const player = { x: 79.5, y: 10.1, z: 122.0, vy: 0, yaw: 3.1416, pitch: 0.14, onGround: false };

  function resetPlayerForWalk() {
    player.x = 79.5;
    player.z = 122.0;
    player.y = getSurfaceY(player.x, player.z) + 0.1;
    player.vy = 0;
    player.yaw = 3.1416;
    player.pitch = 0.14;
    hasHoverPos = false;
    hoverEdgeTurn = 0;
  }

  function placeGlowBlock() {
    const px = Math.floor(player.x + Math.sin(player.yaw) * 2.2) + 0.5;
    const pz = Math.floor(player.z + Math.cos(player.yaw) * 2.2) + 0.5;
    const py = getSurfaceY(px, pz);
    const kind = customBlocks.length % 4;
    customBlocks.push({ x: px, y: py, z: pz, kind });
    if (customBlocks.length > 24) customBlocks.shift();
    try {
      window.localStorage.setItem("hacktonix_custom_blocks", JSON.stringify(customBlocks));
    } catch { /* ignore */ }
    sfx.click();
    callbacks.onCustomBlockCount?.(customBlocks.length);
  }

  function applyPreset(name: CamPresetKey) {
    tourTime = 0;
    const p = camPresets[name];
    camGoal.yaw = p.yaw;
    camGoal.pitch = p.pitch;
    camGoal.dist = p.dist;
    camGoal.target = [...p.target] as [number, number, number];
  }

  callbacks.onRegisterActions({
    enterWorld: () => {
      tourTime = 0;
      // Begin orbiting immediately from right in front of the HACKTONIX sign out into full island view
      const s = camPresets.sign;
      cam.yaw = s.yaw;
      cam.pitch = s.pitch;
      cam.dist = s.dist;
      cam.target = [...s.target] as [number, number, number];
      applyPreset("overview");
    },
    returnToHero: () => {
      tourTime = 0;
      const s = camPresets.sign;
      cam.yaw = s.yaw;
      cam.pitch = s.pitch;
      cam.dist = s.dist;
      cam.target = [...s.target] as [number, number, number];
      applyPreset("overview");
    },
    applyPreset,
    resetPlayerForWalk,
    setVirtualKey: (code: string, pressed: boolean) => {
      if (pressed) keys.add(code);
      else keys.delete(code);
    },
    launchFireworks,
    startTour: () => {
      tourTime = 14.0;
    },
    placeGlowBlock,
  });

  const keys = new Set<string>();
  const onKeyDown = (e: KeyboardEvent) => {
    const st = stateRef.current;
    if (e.code === "Escape" && st.siteMode === "world") {
      callbacks.onExitToHero();
      return;
    }
    if (st.siteMode !== "world") return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") return;

    if (e.code === "KeyF") {
      tourTime = 0;
      const nextWalk = !st.walkMode;
      if (nextWalk) resetPlayerForWalk();
      callbacks.onToggleWalk(nextWalk);
      e.preventDefault();
    } else if (e.code === "KeyE" && st.walkMode) {
      callbacks.onInspectNear();
      e.preventDefault();
    } else if (e.code === "KeyB" && st.walkMode) {
      placeGlowBlock();
      e.preventDefault();
    } else if (e.code === "Space" && !st.walkMode) {
      callbacks.onToggleAutoOrbit(!st.autoOrbit);
      e.preventDefault();
    } else if (/^Digit[1-5]$/.test(e.code)) {
      tourTime = 0;
      callbacks.onSelectLandmarkIdx(Number(e.code.slice(5)) - 1);
      e.preventDefault();
    } else {
      if (e.code === "Space") e.preventDefault();
      keys.add(e.code);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  let dragMode: "look" | "pan" | "orbit" | null = null;
  let lastMX = 0;
  let lastMY = 0;
  let hasHoverPos = false;
  let hoverEdgeTurn = 0;
  const onContextMenu = (e: MouseEvent) => e.preventDefault();
  const onMouseDown = (e: MouseEvent) => {
    tourTime = 0;
    dragMode = stateRef.current.walkMode ? "look" : (e.button === 2 || e.shiftKey ? "pan" : "orbit");
    lastMX = e.clientX;
    lastMY = e.clientY;
    hasHoverPos = true;
  };
  const onMouseUp = () => { dragMode = null; };
  const onMouseLeave = () => { hasHoverPos = false; hoverEdgeTurn = 0; };
  const onMouseMove = (e: MouseEvent) => {
    const st = stateRef.current;
    if (st.walkMode && st.siteMode === "world") {
      if (e.target !== canvas && !dragMode) {
        hasHoverPos = false;
        hoverEdgeTurn = 0;
        return;
      }
      if (!hasHoverPos) {
        lastMX = e.clientX;
        lastMY = e.clientY;
        hasHoverPos = true;
        return;
      }
      const dx = e.clientX - lastMX;
      const dy = e.clientY - lastMY;
      lastMX = e.clientX;
      lastMY = e.clientY;
      if (Math.abs(dx) < 120 && Math.abs(dy) < 120) {
        const sens = Math.max(0.4, Math.min(2.4, st.lookSens || 1.0));
        player.yaw -= dx * 0.0045 * sens;
        player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy * 0.0040 * sens));
      }
      const edgeW = 48;
      if (e.clientX < edgeW) hoverEdgeTurn = (1 - e.clientX / edgeW) * 1.65;
      else if (e.clientX > window.innerWidth - edgeW) hoverEdgeTurn = -((e.clientX - (window.innerWidth - edgeW)) / edgeW) * 1.65;
      else hoverEdgeTurn = 0;
      return;
    }
    hasHoverPos = false;
    hoverEdgeTurn = 0;
    if (!dragMode) return;
    const dx = e.clientX - lastMX;
    const dy = e.clientY - lastMY;
    lastMX = e.clientX;
    lastMY = e.clientY;
    if (dragMode === "orbit") {
      camGoal.yaw -= dx * 0.007;
      camGoal.pitch = Math.max(-0.5, Math.min(1.42, camGoal.pitch + dy * 0.007));
    } else {
      const panScale = camGoal.dist * 0.0018;
      const rx = Math.cos(camGoal.yaw), rz = -Math.sin(camGoal.yaw);
      camGoal.target[0] -= (rx * dx + Math.sin(camGoal.yaw) * dy) * panScale;
      camGoal.target[2] -= (rz * dx + Math.cos(camGoal.yaw) * dy) * panScale;
    }
  };
  const onWheel = (e: WheelEvent) => {
    tourTime = 0;
    if (!stateRef.current.walkMode) {
      camGoal.dist = Math.max(5, Math.min(125, camGoal.dist * (1 + e.deltaY * 0.001)));
    }
    e.preventDefault();
  };

  let lastTouchDist = 0;
  const onTouchStart = (e: TouchEvent) => {
    tourTime = 0;
    if (e.touches.length === 1) {
      dragMode = stateRef.current.walkMode ? "look" : "orbit";
      lastMX = e.touches[0].clientX;
      lastMY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      dragMode = null;
      lastTouchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  };
  const onTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 1 && dragMode) {
      const dx = e.touches[0].clientX - lastMX;
      const dy = e.touches[0].clientY - lastMY;
      lastMX = e.touches[0].clientX;
      lastMY = e.touches[0].clientY;
      if (stateRef.current.walkMode) {
        const sens = Math.max(0.4, Math.min(2.4, stateRef.current.lookSens || 1.0));
        player.yaw -= dx * 0.006 * sens;
        player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy * 0.006 * sens));
      } else {
        camGoal.yaw -= dx * 0.008;
        camGoal.pitch = Math.max(-0.5, Math.min(1.42, camGoal.pitch + dy * 0.008));
      }
    } else if (e.touches.length === 2 && !stateRef.current.walkMode) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      camGoal.dist = Math.max(5, Math.min(115, camGoal.dist * (lastTouchDist / Math.max(1, d))));
      lastTouchDist = d;
    }
  };

  canvas.addEventListener("contextmenu", onContextMenu);
  canvas.addEventListener("mousedown", onMouseDown);
  canvas.addEventListener("mouseleave", onMouseLeave);
  window.addEventListener("mouseup", onMouseUp);
  window.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchmove", onTouchMove, { passive: true });

  function collidesAt(px: number, py: number, pz: number) {
    const r = 0.28;
    for (const dx of [-r, r]) {
      for (const dz of [-r, r]) {
        for (const dy of [0.1, 0.9, 1.65]) {
          if (isSolid(getB(Math.floor(px + dx), Math.floor(py + dy), Math.floor(pz + dz)))) return true;
        }
      }
    }
    return false;
  }

  let wasInWater = false;
  let stepAccum = 0;
  function updatePlayer(dt: number) {
    if (hoverEdgeTurn !== 0) player.yaw += hoverEdgeTurn * dt;
    const inWater = getB(Math.floor(player.x), Math.floor(player.y + 0.5), Math.floor(player.z)) === B.WATER;
    if (inWater && !wasInWater) sfx.splash();
    wasInWater = inWater;
    const moveSpeed = inWater ? 3.2 : 5.2;
    let mx = 0, mz = 0;
    const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw);
    const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
    if (keys.has("KeyW") || keys.has("ArrowUp"))    { mx += fx; mz += fz; }
    if (keys.has("KeyS") || keys.has("ArrowDown"))  { mx -= fx; mz -= fz; }
    if (keys.has("KeyD") || keys.has("ArrowRight")) { mx -= rx; mz -= rz; }
    if (keys.has("KeyA") || keys.has("ArrowLeft"))  { mx += rx; mz += rz; }

    const mLen = Math.hypot(mx, mz);
    if (mLen > 0.001) {
      mx = (mx / mLen) * moveSpeed * dt;
      mz = (mz / mLen) * moveSpeed * dt;
      if (!collidesAt(player.x + mx, player.y, player.z)) {
        player.x += mx;
      } else if (player.onGround && !collidesAt(player.x + mx, player.y + 1.05, player.z)) {
        player.x += mx;
        player.y += 1.02;
      }
      if (!collidesAt(player.x, player.y, player.z + mz)) {
        player.z += mz;
      } else if (player.onGround && !collidesAt(player.x, player.y + 1.05, player.z + mz)) {
        player.z += mz;
        player.y += 1.02;
      }
    }
    player.x = Math.max(2, Math.min(WX - 2, player.x));
    player.z = Math.max(2, Math.min(WZ - 2, player.z));

    if (inWater) {
      player.vy += (keys.has("Space") ? 14.0 : -3.5) * dt;
      player.vy *= Math.exp(-5.0 * dt);
    } else {
      if (keys.has("Space") && player.onGround) {
        player.vy = 7.4;
        player.onGround = false;
      }
      player.vy -= 21.0 * dt;
    }

    const nextY = player.y + player.vy * dt;
    if (player.vy <= 0 && collidesAt(player.x, nextY, player.z)) {
      player.vy = 0;
      player.onGround = true;
    } else if (player.vy > 0 && collidesAt(player.x, nextY, player.z)) {
      player.vy = 0;
    } else {
      player.y = Math.max(1.5, nextY);
      player.onGround = false;
    }
    if (mLen > 0.001 && player.onGround && !inWater) {
      stepAccum += moveSpeed * dt;
      if (stepAccum >= 1.75) {
        stepAccum = 0;
        const under = getB(Math.floor(player.x), Math.floor(player.y - 0.35), Math.floor(player.z));
        const surf: "grass" | "sand" | "wood" | "stone" =
          under === B.SAND || under === B.SANDSTONE ? "sand"
          : under === B.OAK_PLANKS || under === B.OAK_LOG ? "wood"
          : under === B.STONE || under === B.COBBLESTONE || under === B.STONE_BRICKS || under === B.DEEPSLATE_BRICKS ? "stone"
          : "grass";
        sfx.step(surf);
      }
    } else {
      stepAccum = 0.9;
    }
  }

  function getAtmosphere(_t: number, dt: number) {
    const st = stateRef.current;
    rainBlend += ((st.isRaining ? 1 : 0) - rainBlend) * Math.min(1, dt * 3.0);

    let sunElev = 0.72;
    if (st.timeMode === "day") sunElev = 0.72;
    else if (st.timeMode === "sunset") sunElev = 0.14;
    else if (st.timeMode === "night") sunElev = -0.55;
    else if (st.timeMode === "cycle") {
      cycleAngle += 0.0032;
      sunElev = Math.sin(cycleAngle);
    }

    const sunDir = [0.65, sunElev, -0.55];
    const dayT = Math.max(0, Math.min(1, (sunElev + 0.15) / 0.75));
    const sunsetT = Math.max(0, 1.0 - Math.abs(sunElev - 0.12) * 3.8);
    const nightT = Math.max(0, Math.min(1, (-sunElev + 0.05) / 0.45));
    const lerp3 = (a: number[], b: number[], k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

    // Crisp sunlit Day (clear Beach & Forest, misty Mountains) & Magic Forest Night
    let skyTop = lerp3([0.05, 0.11, 0.24], [0.22, 0.56, 0.94], dayT);
    let skyHorizon = lerp3([0.11, 0.28, 0.38], [0.70, 0.88, 0.98], dayT);
    let sunColor = lerp3([0.24, 0.40, 0.54], [1.08, 1.00, 0.86], dayT);
    let ambient = lerp3([0.24, 0.35, 0.42], [0.42, 0.50, 0.56], dayT);

    if (sunsetT > 0.01) {
      skyTop = lerp3(skyTop, [0.32, 0.24, 0.48], sunsetT * 0.85);
      skyHorizon = lerp3(skyHorizon, [0.96, 0.54, 0.30], sunsetT * 0.9);
      sunColor = lerp3(sunColor, [1.15, 0.56, 0.26], sunsetT);
      ambient = lerp3(ambient, [0.46, 0.32, 0.34], sunsetT * 0.8);
    }
    if (rainBlend > 0.01) {
      skyTop = lerp3(skyTop, [0.22, 0.26, 0.34], rainBlend * 0.78);
      skyHorizon = lerp3(skyHorizon, [0.36, 0.42, 0.50], rainBlend * 0.82);
      sunColor = lerp3(sunColor, [0.32, 0.36, 0.44], rainBlend * 0.72);
      ambient = lerp3(ambient, [0.30, 0.34, 0.40], rainBlend * 0.55);
    }

    return { sunDir, skyTop, skyHorizon, sunColor, ambient, nightT };
  }

  const locWorld = {
    aPos: gl.getAttribLocation(worldProg, "aPos"),
    aNorm: gl.getAttribLocation(worldProg, "aNorm"),
    aUV: gl.getAttribLocation(worldProg, "aUV"),
    aShade: gl.getAttribLocation(worldProg, "aShade"),
    aBlockLight: gl.getAttribLocation(worldProg, "aBlockLight"),
    aWaterFlag: gl.getAttribLocation(worldProg, "aWaterFlag"),
    aWindFlag: gl.getAttribLocation(worldProg, "aWindFlag"),
    uProj: gl.getUniformLocation(worldProg, "uProj"),
    uView: gl.getUniformLocation(worldProg, "uView"),
    uModel: gl.getUniformLocation(worldProg, "uModel"),
    uOffset: gl.getUniformLocation(worldProg, "uOffset"),
    uTime: gl.getUniformLocation(worldProg, "uTime"),
    uAtlas: gl.getUniformLocation(worldProg, "uAtlas"),
    uSunDir: gl.getUniformLocation(worldProg, "uSunDir"),
    uSunColor: gl.getUniformLocation(worldProg, "uSunColor"),
    uAmbientColor: gl.getUniformLocation(worldProg, "uAmbientColor"),
    uFogColor: gl.getUniformLocation(worldProg, "uFogColor"),
    uSkyTop: gl.getUniformLocation(worldProg, "uSkyTop"),
    uCamPos: gl.getUniformLocation(worldProg, "uCamPos"),
    uRainAmount: gl.getUniformLocation(worldProg, "uRainAmount"),
    uUnderwater: gl.getUniformLocation(worldProg, "uUnderwater"),
    uQuality: gl.getUniformLocation(worldProg, "uQuality"),
    uMistFocus: gl.getUniformLocation(worldProg, "uMistFocus"),
  };

  const locSky = {
    aPos: gl.getAttribLocation(skyProg, "aPos"),
    uInvProjView: gl.getUniformLocation(skyProg, "uInvProjView"),
    uCamPos: gl.getUniformLocation(skyProg, "uCamPos"),
    uSkyTop: gl.getUniformLocation(skyProg, "uSkyTop"),
    uSkyHorizon: gl.getUniformLocation(skyProg, "uSkyHorizon"),
    uSunDir: gl.getUniformLocation(skyProg, "uSunDir"),
    uNightAmount: gl.getUniformLocation(skyProg, "uNightAmount"),
    uRainAmount: gl.getUniformLocation(skyProg, "uRainAmount"),
    uUnderwater: gl.getUniformLocation(skyProg, "uUnderwater"),
    uQuality: gl.getUniformLocation(skyProg, "uQuality"),
    uTime: gl.getUniformLocation(skyProg, "uTime"),
    uMistFocus: gl.getUniformLocation(skyProg, "uMistFocus"),
  };

  const locPart = {
    aPos: gl.getAttribLocation(partProg, "aPos"),
    aColor: gl.getAttribLocation(partProg, "aColor"),
    aSize: gl.getAttribLocation(partProg, "aSize"),
    uProj: gl.getUniformLocation(partProg, "uProj"),
    uView: gl.getUniformLocation(partProg, "uView"),
    uPixelRatio: gl.getUniformLocation(partProg, "uPixelRatio"),
  };

  const locRain = {
    aPos: gl.getAttribLocation(rainProg, "aPos"),
    uProj: gl.getUniformLocation(rainProg, "uProj"),
    uView: gl.getUniformLocation(rainProg, "uView"),
  };

  function bindAttrib(buf: WebGLBuffer | null, loc: number, size: number) {
    if (loc < 0 || !buf) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }

  function drawBatches(batches: UploadedBatch[], offset: [number, number, number] = [0, 0, 0], modelMat = IDENTITY_MAT) {
    gl.uniform3f(locWorld.uOffset, offset[0], offset[1], offset[2]);
    gl.uniformMatrix4fv(locWorld.uModel, false, modelMat);
    for (const b of batches) {
      bindAttrib(b.pos, locWorld.aPos, 3);
      bindAttrib(b.norm, locWorld.aNorm, 3);
      bindAttrib(b.uv, locWorld.aUV, 2);
      bindAttrib(b.shade, locWorld.aShade, 1);
      bindAttrib(b.blockLight, locWorld.aBlockLight, 1);
      bindAttrib(b.waterFlag, locWorld.aWaterFlag, 1);
      bindAttrib(b.windFlag, locWorld.aWindFlag, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
      gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
    }
  }

  function renderEntities(t: number) {
    const drawPart = (b: UploadedBatch[], m: Float32Array<ArrayBufferLike>) => drawBatches(b, [0, 0, 0], m as Float32Array<ArrayBuffer>);

    // Floating HACKTONIX 27 Sky Banner angled ~33° toward main island view + Flanking Sky Citadels
    drawPart(meshes.sign, mat4Transform(80.0, 46.4 + Math.sin(t * 1.45) * 0.34, 46.0, 0, -0.58, 0));
    drawPart(meshes.skyIsleWest, mat4Transform(0, Math.sin(t * 1.15 + 0.9) * 0.42, 0, 0, 0, 0));
    drawPart(meshes.skyIsleEast, mat4Transform(0, Math.sin(t * 1.25 + 2.4) * 0.46, 0, 0, 0, 0));
    drawPart(meshes.skyShards, mat4Transform(0, Math.sin(t * 1.65 + 4.1) * 0.52, 0, 0, 0, 0));

    // Slow-drifting layered Voxel Clouds overhead
    drawPart(meshes.clouds, mat4Transform(Math.sin(t * 0.032) * 32, 0, Math.sin(t * 0.024) * 10, 0, 0, 0));

    const bobY = WATER_LEVEL + 0.72 + Math.sin(t * 2.1) * 0.055;
    drawPart(meshes.boat, mat4Transform(82.4, bobY, 118.5, Math.sin(t * 1.7) * 0.04, 0.12, Math.cos(t * 1.4) * 0.045));
    drawPart(meshes.rowboat, mat4Transform(62.2, bobY, 92.2, Math.cos(t * 1.9) * 0.04, 0.65, Math.sin(t * 1.6) * 0.045));
    drawPart(meshes.rowboat, mat4Transform(73.8, bobY + 0.02, 104.5, Math.sin(t * 1.8 + 1.2) * 0.04, -0.45, Math.cos(t * 1.5 + 0.8) * 0.045));
    const galY = WATER_LEVEL + 0.72 + Math.sin(t * 1.4 + 1.0) * 0.08;
    drawPart(meshes.galleon, mat4Transform(46.0, galY, 118.0, Math.sin(t * 1.1) * 0.025, -0.55 + Math.sin(t * 0.5) * 0.04, Math.cos(t * 0.9) * 0.03));

    for (const rel of relics) {
      if (rel.collected) continue;
      drawPart(meshes.relic, mat4Transform(rel.x, rel.y + Math.sin(t * 2.4 + rel.id) * 0.25, rel.z, 0.25, t * 1.8 + rel.id, 0.25));
    }
    for (const cb of customBlocks) {
      drawPart(meshes.glowBlocks[cb.kind % meshes.glowBlocks.length], mat4Transform(cb.x, cb.y, cb.z, 0, 0, 0));
    }

    for (const npc of npcs) {
      const lookYaw = npc.yaw + Math.sin(t * 0.8 + npc.phase) * 0.32;
      const bodyMat = mat4Transform(npc.x, npc.y, npc.z, 0, npc.yaw, 0);
      drawPart(meshes.npcParts.legs, bodyMat);
      drawPart(meshes.npcParts.body, bodyMat);
      drawPart(meshes.npcParts.head, mat4Mul(bodyMat, mat4Transform(0, 1.12, 0, Math.sin(t * 1.4 + npc.phase) * 0.06, lookYaw - npc.yaw, 0)));
      const armWave = Math.sin(t * 1.9 + npc.phase) * 0.14;
      drawPart(meshes.npcParts.arm, mat4Mul(bodyMat, mat4Transform(-0.30, 1.04, 0, armWave, 0, 0.08)));
      const rArmMat = mat4Mul(bodyMat, mat4Transform(0.30, 1.04, 0, -0.45 + Math.sin(t * 1.5 + npc.phase) * 0.08, 0, -0.06));
      drawPart(meshes.npcParts.arm, rArmMat);
      drawPart(meshes.npcParts.lantern, mat4Mul(rArmMat, mat4Transform(0, -0.46, 0.08, 0.45, 0, 0)));
    }

    for (const m of landMobs) {
      const parts = m.kind === "sheep" ? meshes.sheepParts : meshes.pigParts;
      const isWalking = m.pauseTime <= 0;
      const swing = isWalking ? Math.sin(m.phase) * 0.48 : 0;
      const bodyMat = mat4Transform(m.x, m.y, m.z, 0, m.yaw, 0);
      drawPart(parts.body, bodyMat);

      const headH = m.kind === "sheep" ? 0.90 : 0.66;
      const headZ = m.kind === "sheep" ? 0.48 : 0.40;
      const headLook = isWalking ? 0 : Math.sin(t * 1.8 + m.phase) * 0.18;
      const headPitch = isWalking ? 0 : Math.max(0, Math.sin(t * 1.1 + m.phase)) * 0.25;
      drawPart(parts.head, mat4Mul(bodyMat, mat4Transform(0, headH, headZ, headPitch, headLook, 0)));

      const legY = m.kind === "sheep" ? 0.38 : 0.28;
      const lx = m.kind === "sheep" ? 0.18 : 0.16;
      const lz = m.kind === "sheep" ? 0.32 : 0.27;
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform(-lx, legY, -lz, swing, 0, 0)));
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform( lx, legY, -lz, -swing, 0, 0)));
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform(-lx, legY,  lz, -swing, 0, 0)));
      drawPart(parts.leg, mat4Mul(bodyMat, mat4Transform( lx, legY,  lz, swing, 0, 0)));
    }

    for (const s of swimmers) {
      const ang = t * s.speed + s.phase;
      const sx = s.cx + Math.cos(ang) * s.r;
      const sz = s.cz + Math.sin(ang) * s.r;
      const sy = s.y + Math.sin(t * 1.4 + s.phase) * 0.25;
      const heading = Math.atan2(-Math.sin(ang) * s.speed, Math.cos(ang) * s.speed);
      if (s.kind === "fish") {
        const fm = mat4Transform(sx, sy, sz, 0, heading, 0);
        drawPart(meshes.fishParts.body, fm);
        drawPart(meshes.fishParts.tail, mat4Mul(fm, mat4Transform(0, 0, -0.22, 0, Math.sin(t * 11 + s.phase) * 0.38, 0)));
      } else {
        const sm = mat4Transform(sx, sy, sz, Math.sin(t * 2 + s.phase) * 0.15, heading, 0);
        drawPart(meshes.squidParts.head, sm);
        const splay = 0.22 + Math.sin(t * 3.5 + s.phase) * 0.18;
        for (let ti = 0; ti < 4; ti++) {
          const ta = (ti / 4) * Math.PI * 2;
          drawPart(meshes.squidParts.tentacle, mat4Mul(sm, mat4Transform(Math.cos(ta) * 0.12, 0, Math.sin(ta) * 0.12, Math.sin(ta) * splay, 0, -Math.cos(ta) * splay)));
        }
      }
    }

    for (const b of bees) {
      const ba = t * 1.55 + b.phase;
      const bx = b.ax + Math.cos(ba) * b.r;
      const bz = b.az + Math.sin(ba * 1.3) * (b.r * 0.75);
      const by = b.ay + Math.sin(t * 4.0 + b.phase) * 0.22;
      const bYaw = Math.atan2(-Math.sin(ba), 1.3 * Math.cos(ba * 1.3));
      const bm = mat4Transform(bx, by, bz, 0, bYaw, 0);
      drawPart(meshes.beeParts.body, bm);
      const flap = Math.sin(t * 38 + b.phase) * 0.65;
      drawPart(meshes.beeParts.wing, mat4Mul(bm, mat4Transform(0.08, 0.12, 0, 0, 0, flap)));
      drawPart(meshes.beeParts.wing, mat4Mul(bm, mat4Transform(-0.08, 0.12, 0, 0, Math.PI, -flap)));
    }

    for (const bd of birds) {
      const ba = t * bd.speed + bd.phase;
      const bx = bd.cx + Math.cos(ba) * bd.rx;
      const bz = bd.cz + Math.sin(ba) * bd.rz;
      const by = bd.cy + Math.sin(t * 1.3 + bd.phase) * 1.4;
      const bYaw = Math.atan2(-Math.sin(ba) * bd.speed * bd.rx, Math.cos(ba) * bd.speed * bd.rz);
      const bm = mat4Transform(bx, by, bz, Math.sin(t * 1.2 + bd.phase) * 0.08, bYaw, 0);
      drawPart(meshes.birdParts.body, bm);
      const wingFlap = Math.sin(t * 11.0 + bd.phase) * 0.58;
      drawPart(meshes.birdParts.wing, mat4Mul(bm, mat4Transform(0.10, 0.06, 0, 0, 0, wingFlap)));
      drawPart(meshes.birdParts.wing, mat4Mul(bm, mat4Transform(-0.10, 0.06, 0, 0, Math.PI, -wingFlap)));
    }
  }

  let qualityLevel = 0; // Start in fast Balanced mode; auto-promote to Enhanced only if FPS supports it
  let fpsFrames = 0;
  let fpsAccum = 0;
  let downgradeCooldown = 0;

  function resize() {
    const maxDpr = isMobile ? 1.0 : (qualityLevel > 0 ? 1.5 : 1.25);
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }
  window.addEventListener("resize", resize);
  resize();

  let rafId = 0;
  let lastTime = performance.now();
  let lastNearId: LandmarkId | null = null;
  let ambientAccum = 0;

  function frame(now: number) {
    rafId = requestAnimationFrame(frame);
    if (document.hidden) {
      lastTime = now;
      return;
    }
    const rawDt = (now - lastTime) / 1000;
    const dt = Math.min(0.05, rawDt);
    lastTime = now;

    const stNow = stateRef.current;
    // Graphics Preference override or Runtime FPS Monitor
    if (stNow.gfxPref === "high" && qualityLevel !== 1) {
      qualityLevel = 1;
      resize();
      callbacks.onQualityChange?.("enhanced");
    } else if (stNow.gfxPref === "fast" && qualityLevel !== 0) {
      qualityLevel = 0;
      resize();
      callbacks.onQualityChange?.("balanced");
    } else if (stNow.gfxPref === "auto" && rawDt > 0 && rawDt < 0.25) {
      fpsFrames++;
      fpsAccum += rawDt;
      if (downgradeCooldown > 0) downgradeCooldown -= rawDt;
      const sampleWindow = qualityLevel === 0 && downgradeCooldown <= 0 ? 35 : 55;
      if (fpsFrames >= sampleWindow) {
        const avgFps = fpsFrames / Math.max(0.001, fpsAccum);
        if (qualityLevel === 0 && downgradeCooldown <= 0 && avgFps >= (isMobile ? 54 : 50)) {
          qualityLevel = 1;
          resize();
          callbacks.onQualityChange?.("enhanced");
        } else if (qualityLevel === 1 && avgFps < 40) {
          qualityLevel = 0;
          downgradeCooldown = 12.0;
          resize();
          callbacks.onQualityChange?.("balanced");
        }
        fpsFrames = 0;
        fpsAccum = 0;
      }
    }
    const t = now / 1000;
    const st = stNow;

    updateLandMobs(dt, t);
    updateParticles(dt);

    let eye: number[];
    let target: number[];
    if (st.walkMode) {
      updatePlayer(dt);
      eye = [player.x, player.y + 1.62, player.z];
      target = [
        eye[0] + Math.sin(player.yaw) * Math.cos(player.pitch),
        eye[1] + Math.sin(player.pitch),
        eye[2] + Math.cos(player.yaw) * Math.cos(player.pitch),
      ];
    } else {
      const panSpeed = camGoal.dist * 0.55 * dt;
      const fx = -Math.sin(camGoal.yaw), fz = -Math.cos(camGoal.yaw);
      const rx = Math.cos(camGoal.yaw), rz = -Math.sin(camGoal.yaw);
      if (st.siteMode === "world") {
        if (keys.has("KeyW") || keys.has("ArrowUp"))    { camGoal.target[0] += fx * panSpeed; camGoal.target[2] += fz * panSpeed; }
        if (keys.has("KeyS") || keys.has("ArrowDown"))  { camGoal.target[0] -= fx * panSpeed; camGoal.target[2] -= fz * panSpeed; }
        if (keys.has("KeyD") || keys.has("ArrowRight")) { camGoal.target[0] += rx * panSpeed; camGoal.target[2] += rz * panSpeed; }
        if (keys.has("KeyA") || keys.has("ArrowLeft"))  { camGoal.target[0] -= rx * panSpeed; camGoal.target[2] -= rz * panSpeed; }
      }
      if (tourTime > 0 && st.siteMode === "world") {
        tourTime = Math.max(0, tourTime - dt);
        const prog = 1 - tourTime / 14.0;
        const wps = [
          { yaw: 0.25, pitch: 0.26, dist: 38, target: [80.0, 12.0, 114.0] },
          { yaw: -0.45, pitch: 0.28, dist: 32, target: [42.0, 15.0, 82.0] },
          { yaw: 0.35, pitch: 0.22, dist: 34, target: [68.0, 21.0, 62.0] },
          { yaw: 0.05, pitch: 0.11, dist: 50, target: [80.0, 45.2, 46.0] },
        ];
        const seg = Math.min(wps.length - 2, Math.floor(prog * (wps.length - 1)));
        const u = Math.max(0, Math.min(1, prog * (wps.length - 1) - seg));
        const su = u * u * (3 - 2 * u);
        const A = wps[seg], Bw = wps[seg + 1];
        camGoal.yaw = A.yaw + (Bw.yaw - A.yaw) * su;
        camGoal.pitch = A.pitch + (Bw.pitch - A.pitch) * su;
        camGoal.dist = A.dist + (Bw.dist - A.dist) * su;
        camGoal.target = [
          A.target[0] + (Bw.target[0] - A.target[0]) * su,
          A.target[1] + (Bw.target[1] - A.target[1]) * su,
          A.target[2] + (Bw.target[2] - A.target[2]) * su,
        ];
        if (tourTime === 0) applyPreset("overview");
      } else if (st.autoOrbit && !dragMode) {
        camGoal.yaw += dt * 0.14;
      }

      const k = 1 - Math.exp(-3.4 * dt);
      cam.yaw += (camGoal.yaw - cam.yaw) * k;
      cam.pitch += (camGoal.pitch - cam.pitch) * k;
      cam.dist += (camGoal.dist - cam.dist) * k;
      cam.target[0] += (camGoal.target[0] - cam.target[0]) * k;
      cam.target[1] += (camGoal.target[1] - cam.target[1]) * k;
      cam.target[2] += (camGoal.target[2] - cam.target[2]) * k;

      eye = [
        cam.target[0] + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
        cam.target[1] + Math.sin(cam.pitch) * cam.dist,
        cam.target[2] + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      ];
      target = cam.target;
    }

    const underwater = eye[1] < WATER_LEVEL + 0.86 ? 1.0 : 0.0;
    const proj = mat4Perspective((st.walkMode ? 65 : 48) * Math.PI / 180, canvas.width / Math.max(1, canvas.height), 0.2, 520);
    const view = mat4LookAt(eye, target, [0, 1, 0]);
    const projView = mat4Mul(proj, view);
    const invProjView = mat4Invert(projView);
    const atm = getAtmosphere(t, dt);

    // Zone-aware 0 KB Ambient Soundscape pulse (waves, waterfalls, forest, portal)
    if (st.siteMode === "world") {
      ambientAccum += dt;
      if (ambientAccum >= 2.2) {
        ambientAccum = -Math.random() * 0.9;
        const ax = st.walkMode ? player.x : cam.target[0];
        const az = st.walkMode ? player.z : cam.target[2];
        const nearWaterfall = waterfallPositions.some(([wx, , wz]) => Math.hypot(ax - wx, az - wz) < 18);
        const nearPortal = portalPositions.some(([px, , pz]) => Math.hypot(ax - px, az - pz) < 12);
        const zone: "ocean" | "forest" | "waterfall" | "portal" =
          nearWaterfall ? "waterfall" : nearPortal ? "portal" : (az > 64 && az < 104 ? "forest" : "ocean");
        sfx.ambientPulse(zone, atm.nightT > 0.45);
      }
      if (st.walkMode) {
        for (const rel of relics) {
          if (!rel.collected && Math.hypot(player.x - rel.x, player.z - rel.z) < 2.8 && Math.abs(player.y + 1.0 - rel.y) < 3.5) {
            rel.collected = true;
            const collectedCount = relics.filter((r) => r.collected).length;
            const ids = relics.filter((r) => r.collected).map((r) => r.id);
            try { window.localStorage.setItem("hacktonix_relics", JSON.stringify(ids)); } catch { /* ignore */ }
            sfx.achievement();
            for (let s = 0; s < 24; s++) {
              spawnParticle(rel.x, rel.y, rel.z, (Math.random() - 0.5) * 3.5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 3.5, 0.9, 0.35, 0.98, 0.55, 1.0, 16, 4.0);
            }
            const finishedAll = collectedCount === relics.length;
            if (finishedAll) launchFireworks(8);
            callbacks.onRelicCount?.(collectedCount, relics.length, finishedAll);
          }
        }
      }
    }

    // Project 3D landmark floating nametags directly onto DOM (zero React re-renders)
    if (st.siteMode === "world") {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      for (const lm of LANDMARKS) {
        const el = tagRefs.current[lm.id];
        if (!el) continue;
        const [lx, ly, lz] = lm.pos;
        const bob = Math.sin(t * 2.2 + lx) * 0.22;
        const cx = projView[0]*lx + projView[4]*(ly+bob) + projView[8]*lz + projView[12];
        const cy = projView[1]*lx + projView[5]*(ly+bob) + projView[9]*lz + projView[13];
        const cw = projView[3]*lx + projView[7]*(ly+bob) + projView[11]*lz + projView[15];
        if (cw > 0.2) {
          const sx = (cx / cw * 0.5 + 0.5) * vw;
          const sy = (-cy / cw * 0.5 + 0.5) * vh;
          const onScreen = sx > 24 && sx < vw - 24 && sy > 52 && sy < vh - 76;
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          el.style.opacity = onScreen ? "1" : "0";
          el.style.pointerEvents = onScreen ? "auto" : "none";
        } else {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        }
      }
    }

    // Walk-mode proximity check for RPG-style landmark auto-prompt
    let nearId: LandmarkId | null = null;
    if (st.siteMode === "world" && st.walkMode) {
      let bestDist = 4.8;
      for (const lm of LANDMARKS) {
        const d = Math.hypot(player.x - lm.pos[0], player.z - lm.pos[2]);
        if (d < bestDist && Math.abs(player.y - lm.pos[1]) < 7.5) {
          bestDist = d;
          nearId = lm.id;
        }
      }
    }
    if (nearId !== lastNearId) {
      lastNearId = nearId;
      callbacks.onNearLandmark(nearId);
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.05, 0.08, 0.14, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const rawMist = st.walkMode ? 0.0 : Math.max(0, Math.min(1, (cam.dist - 28.0) / 52.0));
    const mistFocus = rawMist * rawMist * (3.0 - 2.0 * rawMist);

    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    gl.useProgram(skyProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyQuad);
    gl.enableVertexAttribArray(locSky.aPos);
    gl.vertexAttribPointer(locSky.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(locSky.uInvProjView, false, invProjView);
    gl.uniform3fv(locSky.uCamPos, eye);
    gl.uniform3fv(locSky.uSkyTop, atm.skyTop);
    gl.uniform3fv(locSky.uSkyHorizon, atm.skyHorizon);
    gl.uniform3fv(locSky.uSunDir, atm.sunDir);
    gl.uniform1f(locSky.uNightAmount, atm.nightT);
    gl.uniform1f(locSky.uRainAmount, rainBlend);
    gl.uniform1f(locSky.uUnderwater, underwater);
    gl.uniform1f(locSky.uQuality, qualityLevel);
    gl.uniform1f(locSky.uTime, t);
    gl.uniform1f(locSky.uMistFocus, mistFocus);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(locSky.aPos);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.disable(gl.BLEND);

    gl.useProgram(worldProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.uniform1i(locWorld.uAtlas, 0);

    gl.uniformMatrix4fv(locWorld.uProj, false, proj);
    gl.uniformMatrix4fv(locWorld.uView, false, view);
    gl.uniform1f(locWorld.uTime, t);
    gl.uniform3fv(locWorld.uSunDir, atm.sunDir);
    gl.uniform3fv(locWorld.uSunColor, atm.sunColor);
    gl.uniform3fv(locWorld.uAmbientColor, atm.ambient);
    gl.uniform3fv(locWorld.uFogColor, atm.skyHorizon);
    gl.uniform3fv(locWorld.uSkyTop, atm.skyTop);
    gl.uniform3fv(locWorld.uCamPos, eye);
    gl.uniform1f(locWorld.uRainAmount, rainBlend);
    gl.uniform1f(locWorld.uUnderwater, underwater);
    gl.uniform1f(locWorld.uQuality, qualityLevel);
    gl.uniform1f(locWorld.uMistFocus, mistFocus);

    drawBatches(meshes.solid, [0, 0, 0], IDENTITY_MAT);
    renderEntities(t);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    drawBatches(meshes.water, [0, 0, 0], IDENTITY_MAT);
    gl.disable(gl.CULL_FACE);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    drawBatches(meshes.lighthouseBeam, [0, 0, 0], mat4Transform(48.5, 18.5, 121.5, 0, t * 0.75, 0) as Float32Array<ArrayBuffer>);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.CULL_FACE);

    if (particles.length > 0) {
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
      gl.useProgram(partProg);
      gl.uniformMatrix4fv(locPart.uProj, false, proj);
      gl.uniformMatrix4fv(locPart.uView, false, view);
      gl.uniform1f(locPart.uPixelRatio, Math.min(window.devicePixelRatio || 1, 2) * 14.0);

      gl.bindBuffer(gl.ARRAY_BUFFER, partPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, partPosArr.subarray(0, particles.length * 3), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locPart.aPos);
      gl.vertexAttribPointer(locPart.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, partColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, partColArr.subarray(0, particles.length * 4), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locPart.aColor);
      gl.vertexAttribPointer(locPart.aColor, 4, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, partSizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, partSizeArr.subarray(0, particles.length), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locPart.aSize);
      gl.vertexAttribPointer(locPart.aSize, 1, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, particles.length);
    }

    if (rainBlend > 0.05) {
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
      for (let i = 0; i < RAIN_COUNT; i++) {
        const d = rainDrops[i];
        d.oy -= d.spd * dt;
        d.ox -= 2.4 * dt;
        if (d.oy < -8) { d.oy += 26; d.ox = (Math.random() - 0.5) * 38; }
        const wx = eye[0] + d.ox, wy = eye[1] + d.oy, wz = eye[2] + d.oz;
        rainVerts[i * 6] = wx;
        rainVerts[i * 6 + 1] = wy;
        rainVerts[i * 6 + 2] = wz;
        rainVerts[i * 6 + 3] = wx - 0.14;
        rainVerts[i * 6 + 4] = wy - 1.05;
        rainVerts[i * 6 + 5] = wz;
      }
      gl.useProgram(rainProg);
      gl.uniformMatrix4fv(locRain.uProj, false, proj);
      gl.uniformMatrix4fv(locRain.uView, false, view);
      gl.bindBuffer(gl.ARRAY_BUFFER, rainBuf);
      gl.bufferData(gl.ARRAY_BUFFER, rainVerts, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locRain.aPos);
      gl.vertexAttribPointer(locRain.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, RAIN_COUNT * 2);
    }

    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  rafId = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("mouseup", onMouseUp);
    window.removeEventListener("mousemove", onMouseMove);
    canvas.removeEventListener("contextmenu", onContextMenu);
    canvas.removeEventListener("mousedown", onMouseDown);
    canvas.removeEventListener("mouseleave", onMouseLeave);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("touchstart", onTouchStart);
    canvas.removeEventListener("touchmove", onTouchMove);
  };
}

// =========================================================================
// REACT COMPONENT
// =========================================================================
export default function MinecraftIsland({
  title = "HACKTONIX 27",
  badge = "36-Hour Global Hackathon • Jan 24–26",
  subtitle = "Mine ideas, craft bold prototypes, and ship something unforgettable. Join builders, designers, and makers on Hacktonix Island.",
  targetDate = "2027-01-24T09:00:00",
  prizeText = "Free Entry • $10,000+ Prize Pool • Solo or Teams up to 4",
  onRegister,
}: MinecraftIslandProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actionsRef = useRef<EngineActions | null>(null);
  const tagRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [siteMode, setSiteMode] = useState<SiteMode>("hero");
  const [timeMode, setTimeMode] = useState<TimeMode>("day");
  const [isRaining, setIsRaining] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [walkMode, setWalkMode] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gfxTier, setGfxTier] = useState<"enhanced" | "balanced">("balanced");
  const [gfxPref, setGfxPref] = useState<"auto" | "high" | "fast">("auto");
  const [lookSens, setLookSens] = useState(1.0);
  const [savedPass, setSavedPass] = useState<string | null>(null);
  const [relicCount, setRelicCount] = useState(0);
  const [relicTotal, setRelicTotal] = useState(5);
  const [explorerBanner, setExplorerBanner] = useState(false);
  const [customBlockCount, setCustomBlockCount] = useState(0);
  const [activeLandmark, setActiveLandmark] = useState<LandmarkId | null>(null);
  const [nearLandmark, setNearLandmark] = useState<LandmarkId | null>(null);
  const nearLandmarkRef = useRef<LandmarkId | null>(null);
  const [activePreset, setActivePreset] = useState<CamPresetKey>("overview");
  const [webglError, setWebglError] = useState(false);
  const portalOpenedFiredRef = useRef(false);

  const [regOpen, setRegOpen] = useState(false);
  const [regSubmitted, setRegSubmitted] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regTrack, setRegTrack] = useState("AI & Autonomous Agents");
  const [regTeam, setRegTeam] = useState("Solo");

  const [countdown, setCountdown] = useState({ days: "00", hours: "00", mins: "00", secs: "00" });

  const engineStateRef = useRef<EngineState>({
    siteMode,
    timeMode,
    isRaining,
    autoOrbit,
    walkMode,
    gfxPref,
    lookSens,
  });

  useEffect(() => {
    engineStateRef.current = { siteMode, timeMode, isRaining, autoOrbit, walkMode, gfxPref, lookSens };
  }, [siteMode, timeMode, isRaining, autoOrbit, walkMode, gfxPref, lookSens]);

  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    setIsTouchDevice(mobile || "ontouchstart" in window || navigator.maxTouchPoints > 0);
    try {
      const saved = window.localStorage.getItem("hacktonix_builder_pass");
      if (saved) setSavedPass(saved);
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, []);

  useEffect(() => {
    sfx.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(targetDate).getTime() - Date.now());
      if (diff === 0 && !portalOpenedFiredRef.current) {
        portalOpenedFiredRef.current = true;
        actionsRef.current?.launchFireworks(8);
        sfx.achievement();
      }
      const pad2 = (n: number) => String(n).padStart(2, "0");
      setCountdown({
        days: pad2(Math.floor(diff / 86400000)),
        hours: pad2(Math.floor((diff % 86400000) / 3600000)),
        mins: pad2(Math.floor((diff % 3600000) / 60000)),
        secs: pad2(Math.floor((diff % 60000) / 1000)),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return initMinecraftWorld(canvas, engineStateRef, tagRefs, {
      onToggleWalk: (next) => setWalkMode(next),
      onToggleAutoOrbit: (next) => setAutoOrbit(next),
      onNearLandmark: (id) => {
        nearLandmarkRef.current = id;
        setNearLandmark(id);
      },
      onInspectNear: () => {
        const id = nearLandmarkRef.current;
        if (!id) return;
        const lm = LANDMARKS.find((l) => l.id === id);
        if (lm) {
          sfx.cardOpen();
          setWalkMode(false);
          setAutoOrbit(false);
          setActivePreset(lm.preset);
          actionsRef.current?.applyPreset(lm.preset);
          setActiveLandmark(lm.id);
        }
      },
      onSelectLandmarkIdx: (idx: number) => {
        const lm = LANDMARKS[idx];
        if (lm) {
          sfx.cardOpen();
          setWalkMode(false);
          setAutoOrbit(false);
          setActivePreset(lm.preset);
          actionsRef.current?.applyPreset(lm.preset);
          setActiveLandmark(lm.id);
        }
      },
      onRelicCount: (collected, total, unlockedNow) => {
        setRelicCount(collected);
        setRelicTotal(total);
        if (unlockedNow) {
          setExplorerBanner(true);
          window.setTimeout(() => setExplorerBanner(false), 6000);
        }
      },
      onCustomBlockCount: (count) => setCustomBlockCount(count),
      onExitToHero: () => {
        setWalkMode(false);
        setActiveLandmark(null);
        setSiteMode("hero");
        setActivePreset("overview");
        setAutoOrbit(true);
        actionsRef.current?.returnToHero();
      },
      onWebGLError: () => setWebglError(true),
      onRegisterActions: (actions) => { actionsRef.current = actions; },
      onQualityChange: (q) => setGfxTier(q),
    });
  }, []);

  const openLandmark = (lm: LandmarkDef) => {
    sfx.cardOpen();
    if (walkMode) setWalkMode(false);
    setAutoOrbit(false);
    setActivePreset(lm.preset);
    actionsRef.current?.applyPreset(lm.preset);
    setActiveLandmark(lm.id);
  };

  const handleEnterWorld = () => {
    sfx.click();
    setSiteMode("world");
    actionsRef.current?.enterWorld();
  };

  const handleBackHome = () => {
    sfx.click();
    setWalkMode(false);
    setActiveLandmark(null);
    setSettingsOpen(false);
    setSiteMode("hero");
    setActivePreset("overview");
    setAutoOrbit(true);
    actionsRef.current?.returnToHero();
  };

  const handlePreset = (preset: CamPresetKey) => {
    sfx.click();
    if (walkMode) setWalkMode(false);
    setActiveLandmark(null);
    setActivePreset(preset);
    actionsRef.current?.applyPreset(preset);
  };

  const handleToggleWalk = () => {
    sfx.click();
    setActiveLandmark(null);
    const next = !walkMode;
    if (next) actionsRef.current?.resetPlayerForWalk();
    setWalkMode(next);
  };

  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: RegistrationData = {
      name: regName.trim() || "Builder",
      email: regEmail.trim(),
      track: regTrack,
      teamSize: regTeam,
    };
    onRegister?.(payload);
    setSavedPass(`${payload.name} • ${payload.track}`);
    try {
      window.localStorage.setItem("hacktonix_builder_pass", `${payload.name} • ${payload.track}`);
    } catch {
      // Ignore storage access errors
    }
    setRegSubmitted(true);
    sfx.achievement();
    actionsRef.current?.launchFireworks(7);
  };

  const handleStartTour = () => {
    sfx.click();
    if (walkMode) setWalkMode(false);
    setActiveLandmark(null);
    setAutoOrbit(false);
    actionsRef.current?.startTour();
  };

  const currentLandmark = activeLandmark ? LANDMARKS.find((l) => l.id === activeLandmark) || null : null;
  const nearLandmarkDef = nearLandmark ? LANDMARKS.find((l) => l.id === nearLandmark) || null : null;
  const stepLandmark = (dir: -1 | 1) => {
    if (!currentLandmark) return;
    const idx = LANDMARKS.findIndex((l) => l.id === currentLandmark.id);
    const next = LANDMARKS[(idx + dir + LANDMARKS.length) % LANDMARKS.length];
    openLandmark(next);
  };

  return (
    <div className={`mc-island-root ${siteMode === "hero" ? "mode-hero" : "mode-world"}`}>
      <style>{MC_ISLAND_CSS}</style>
      <canvas ref={canvasRef} id="gl" />

      {/* Hackathon Landing Hero */}
      <section className="hero-overlay">
        <div className="hero-card">
          <div className="hero-pill">{badge}</div>
          <h1 className="hero-title">{title}</h1>
          <p className="hero-sub">{subtitle}</p>

          <div className="countdown-label">Portal Opens In</div>
          <div className="countdown-grid">
            <div className="cd-box"><div className="cd-val">{countdown.days}</div><div className="cd-unit">Days</div></div>
            <div className="cd-box"><div className="cd-val">{countdown.hours}</div><div className="cd-unit">Hours</div></div>
            <div className="cd-box"><div className="cd-val">{countdown.mins}</div><div className="cd-unit">Mins</div></div>
            <div className="cd-box"><div className="cd-val">{countdown.secs}</div><div className="cd-unit">Secs</div></div>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="mc-cta mc-cta-primary"
              onClick={() => { sfx.click(); setRegSubmitted(false); setRegOpen(true); }}
            >
              Register
            </button>
            <button type="button" className="mc-cta mc-cta-secondary" onClick={handleEnterWorld}>
              Visit World
            </button>
          </div>

          <div className="hero-meta">{prizeText}</div>
        </div>
      </section>

      {/* Registration Modal */}
      <div
        className={`modal-backdrop ${regOpen ? "open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) setRegOpen(false); }}
      >
        <div className="modal-card">
          <div className="modal-head">
            <h2>PLAYER REGISTRATION</h2>
            <button type="button" className="mc-btn" onClick={() => setRegOpen(false)}>&times;</button>
          </div>
          {!regSubmitted ? (
            <form onSubmit={handleRegSubmit}>
              <div className="form-row">
                <label htmlFor="regName">Builder Name / Gamertag</label>
                <input
                  id="regName"
                  type="text"
                  placeholder="e.g. SteveBuilds"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>
              <div className="form-row">
                <label htmlFor="regEmail">Email Address</label>
                <input
                  id="regEmail"
                  type="email"
                  placeholder="you@domain.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-row">
                <label htmlFor="regTrack">Hackathon Track</label>
                <select id="regTrack" value={regTrack} onChange={(e) => setRegTrack(e.target.value)}>
                  <option value="AI & Autonomous Agents">AI &amp; Autonomous Agents</option>
                  <option value="Interactive Web & 3D">Interactive Web &amp; 3D</option>
                  <option value="Developer Tools & Infra">Developer Tools &amp; Infra</option>
                  <option value="Open Innovation">Open Innovation</option>
                </select>
              </div>
              <div className="form-row">
                <label htmlFor="regTeam">Team Size</label>
                <select id="regTeam" value={regTeam} onChange={(e) => setRegTeam(e.target.value)}>
                  <option value="Solo">Solo (1 Builder)</option>
                  <option value="Duo">Duo (2 Builders)</option>
                  <option value="Squad">Squad (3&ndash;4 Builders)</option>
                </select>
              </div>
              <button type="submit" className="mc-cta mc-cta-primary" style={{ width: "100%", marginTop: 6 }}>
                Join {title}
              </button>
            </form>
          ) : (
            <div className="reg-success" style={{ display: "block" }}>
              <h3>Achievement Get: Registered!</h3>
              <p>
                Welcome, {regName.trim() || "Builder"}! Your spot in &ldquo;{regTrack}&rdquo; is reserved. Want to explore the island?
              </p>
              <button
                type="button"
                className="mc-cta mc-cta-secondary"
                onClick={() => { setRegOpen(false); handleEnterWorld(); }}
              >
                Visit World
              </button>
            </div>
          )}
        </div>
      </div>

      {/* World HUD Top */}
      <div className="hud-top">
        <div className="mc-panel title-badge" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button type="button" className="mc-btn" onClick={handleBackHome}>&larr; Home</button>
          <div>
            <h1>{title} ISLAND</h1>
            <p>Seed #1337 &bull; Voxel AO &bull; 💎 Relics: {relicCount}/{relicTotal}{customBlockCount > 0 ? ` • 🧱 ${customBlockCount}` : ""}</p>
            {savedPass && <div className="pass-chip">🎟️ {savedPass}</div>}
          </div>
        </div>

        <div className="mc-panel controls-cluster">
          <button type="button" className={`mc-btn ${walkMode ? "active" : ""}`} onClick={handleToggleWalk}>
            Walk (F)
          </button>
          <button type="button" className={`mc-btn ${settingsOpen ? "active" : ""}`} onClick={() => { sfx.click(); setSettingsOpen((v) => !v); }}>
            &#9881; Settings
          </button>
        </div>
      </div>

      {/* Collapsible Side Settings Drawer */}
      <aside className={`settings-drawer ${settingsOpen ? "open" : ""}`}>
        <div className="settings-head">
          <span>WORLD SETTINGS</span>
          <button type="button" className="mc-btn" onClick={() => { sfx.click(); setSettingsOpen(false); }}>&times;</button>
        </div>

        <div className="settings-group">
          <div className="settings-label">Time of Day</div>
          <div className="settings-grid-2">
            {(["day", "sunset", "night", "cycle"] as TimeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`mc-btn ${timeMode === mode ? "active" : ""}`}
                onClick={() => { sfx.click(); setTimeMode(mode); }}
              >
                {mode[0].toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-group">
          <div className="settings-label">Environment &amp; Camera</div>
          <div className="settings-stack">
            <button type="button" className={`mc-btn ${autoOrbit ? "active" : ""}`} onClick={() => { sfx.click(); setAutoOrbit((v) => !v); }}>
              Auto-Orbit: {autoOrbit ? "On" : "Off"}
            </button>
            <button type="button" className={`mc-btn ${isRaining ? "active" : ""}`} onClick={() => { sfx.click(); setIsRaining((v) => !v); }}>
              Weather: {isRaining ? "Rain" : "Clear"}
            </button>
            <button type="button" className={`mc-btn ${soundOn ? "active" : ""}`} onClick={() => setSoundOn((v) => !v)}>
              Sound FX: {soundOn ? "On" : "Off"}
            </button>
            <button type="button" className="mc-btn" onClick={() => { sfx.click(); actionsRef.current?.launchFireworks(6); }}>
              🎆 Launch Fireworks
            </button>
            <div style={{ paddingTop: 4 }}>
              <div className="settings-label" style={{ marginBottom: 4 }}>
                Graphics ({gfxTier === "enhanced" ? "Enhanced" : "Balanced"})
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                {(["auto", "high", "fast"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`mc-btn ${gfxPref === m ? "active" : ""}`}
                    style={{ fontSize: 10, padding: "4px 4px" }}
                    onClick={() => { sfx.click(); setGfxPref(m); }}
                  >
                    {m[0].toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ paddingTop: 2 }}>
              <div className="settings-label" style={{ marginBottom: 2 }}>
                Look Sensitivity ({lookSens.toFixed(1)}x)
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={lookSens}
                onChange={(e) => setLookSens(Number(e.target.value))}
                className="settings-range"
              />
            </div>
          </div>
        </div>
      </aside>

      {siteMode === "world" && walkMode && !currentLandmark && <div className="walk-crosshair" />}

      {/* Floating 3D Landmark Nametags */}
      <div className="landmark-tags-layer">
        {LANDMARKS.map((lm) => (
          <button
            key={lm.id}
            ref={(el) => { tagRefs.current[lm.id] = el; }}
            type="button"
            className={`landmark-tag ${activeLandmark === lm.id ? "active" : ""}`}
            onClick={() => openLandmark(lm)}
            title={`Explore ${lm.title}`}
          >
            <span className="landmark-dot" style={{ background: lm.accent }} />
            <span>{lm.icon} {lm.label}</span>
          </button>
        ))}
      </div>

      {/* Interactive Landmark Info Card Modal */}
      <div
        className={`modal-backdrop ${currentLandmark ? "open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) { sfx.click(); setActiveLandmark(null); } }}
      >
        {currentLandmark && (
          <div className="info-card">
            <div className="modal-head" style={{ marginBottom: 6 }}>
              <div>
                <div className="info-badge" style={{ color: currentLandmark.accent }}>
                  {currentLandmark.badge}
                </div>
                <h2>{currentLandmark.icon} {currentLandmark.title}</h2>
              </div>
              <button type="button" className="mc-btn" onClick={() => { sfx.click(); setActiveLandmark(null); }}>&times;</button>
            </div>
            <p className="info-sub">{currentLandmark.subtitle}</p>
            <div className="info-grid">
              {currentLandmark.items.map((item) => (
                <div key={item.heading} className="info-item">
                  <h4>{item.heading}</h4>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
            <div className="info-footer">
              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" className="mc-btn" onClick={() => stepLandmark(-1)}>&larr; Prev</button>
                <button type="button" className="mc-btn" onClick={() => stepLandmark(1)}>Next &rarr;</button>
              </div>
              <button
                type="button"
                className="mc-cta mc-cta-primary"
                style={{ padding: "8px 16px", fontSize: 12 }}
                onClick={() => { sfx.click(); setActiveLandmark(null); setRegSubmitted(false); setRegOpen(true); }}
              >
                Register Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* World HUD Bottom */}
      <div className="hud-bottom">
        <div style={{ display: "flex", gap: 8, pointerEvents: "auto", flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            className={`mc-cta ${walkMode ? "mc-cta-secondary" : "mc-cta-primary"}`}
            style={{ padding: "9px 20px", fontSize: 13 }}
            onClick={handleToggleWalk}
          >
            {walkMode ? "Exit Walk Mode" : "Walk Around"}
          </button>
          {walkMode && (
            <button
              type="button"
              className="mc-cta mc-cta-primary"
              style={{ padding: "9px 16px", fontSize: 12 }}
              onClick={() => actionsRef.current?.placeGlowBlock()}
              title="Drop a glowing monument block ahead of you (Key: B)"
            >
              + Glow Block (B)
            </button>
          )}
        </div>
        <div className="hotbar">
          <button
            type="button"
            className={`mc-btn ${activePreset === "overview" && !activeLandmark ? "active" : ""}`}
            onClick={() => handlePreset("overview")}
          >
            Island View
          </button>
          <button type="button" className="mc-btn" onClick={handleStartTour} title="Guided scenic flyover across the island">
            🎬 Tour
          </button>
          <div className="sep" />
          {LANDMARKS.map((lm, i) => (
            <button
              key={lm.id}
              type="button"
              className={`mc-btn ${activeLandmark === lm.id ? "active" : ""}`}
              onClick={() => openLandmark(lm)}
              title={`Shortcut: Press [${i + 1}]`}
            >
              [{i + 1}] {lm.icon} {lm.label}
            </button>
          ))}
          <div className="sep" />
          <button type="button" className="mc-btn" onClick={() => handlePreset("overview")}>Reset</button>
        </div>
        <div className="help-strip">
          {walkMode ? (
            <>Walk Mode: <b>Move Mouse</b> Look &bull; <b>WASD</b> Move &bull; <b>B</b> Place Block &bull; <b>Space</b> Jump &bull; <b>F</b> Exit</>
          ) : (
            <>Click any glowing tag or press <b>1–5</b> (<b>Tracks, Schedule, Prizes, Rules, Sponsors</b>) &bull; Drag: Orbit &bull; F: Walk</>
          )}
        </div>
      </div>

      {siteMode === "world" && explorerBanner && (
        <div className="proximity-toast" style={{ bottom: 180, borderColor: "#7ee372" }}>
          <span>🏆</span>
          <span><b>Realm Explorer Unlocked!</b> All {relicTotal} Emerald Relics found!</span>
        </div>
      )}

      {siteMode === "world" && walkMode && nearLandmarkDef && !currentLandmark && (
        <button
          type="button"
          className="proximity-toast"
          onClick={() => openLandmark(nearLandmarkDef)}
        >
          <span>{nearLandmarkDef.icon}</span>
          <span>Press <span className="keycap">E</span> to inspect <b>{nearLandmarkDef.label}</b></span>
        </button>
      )}

      {siteMode === "world" && walkMode && isTouchDevice && (
        <div className="touch-dpad">
          <div className="dpad-grid">
            <div />
            <button
              type="button"
              className="dpad-btn"
              onTouchStart={() => actionsRef.current?.setVirtualKey("KeyW", true)}
              onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyW", false)}
              onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyW", false)}
            >&uarr;</button>
            <div />
            <button
              type="button"
              className="dpad-btn"
              onTouchStart={() => actionsRef.current?.setVirtualKey("KeyA", true)}
              onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyA", false)}
              onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyA", false)}
            >&larr;</button>
            <button
              type="button"
              className="dpad-btn"
              onTouchStart={() => actionsRef.current?.setVirtualKey("KeyS", true)}
              onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyS", false)}
              onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyS", false)}
            >&darr;</button>
            <button
              type="button"
              className="dpad-btn"
              onTouchStart={() => actionsRef.current?.setVirtualKey("KeyD", true)}
              onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyD", false)}
              onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyD", false)}
            >&rarr;</button>
          </div>
          <button
            type="button"
            className="dpad-btn jump-btn"
            onTouchStart={() => actionsRef.current?.setVirtualKey("Space", true)}
            onTouchEnd={() => actionsRef.current?.setVirtualKey("Space", false)}
            onTouchCancel={() => actionsRef.current?.setVirtualKey("Space", false)}
          >JUMP</button>
        </div>
      )}

      {webglError && (
        <div className="error-banner" style={{ display: "flex" }}>
          <div>
            <h2 style={{ color: "#ffde59", marginBottom: 8 }}>WebGL Unavailable</h2>
            <p>Please open this page in a modern browser with WebGL enabled.</p>
          </div>
        </div>
      )}
    </div>
  );
}

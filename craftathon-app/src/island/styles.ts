export const MC_ISLAND_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400..700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .mc-island-root {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #0d1324;
    font-family: "Pixelify Sans", "Courier New", Consolas, monospace;
    color: #f3f4f6;
    user-select: none;
    -webkit-user-select: none;
  }
  canvas#gl {
    display: block;
    width: 100vw;
    height: 100vh;
    cursor: grab;
  }
  canvas#gl:active { cursor: grabbing; }

  /* Minecraft-inspired crisp HUD */
  .hud-top {
    position: fixed;
    top: 14px;
    left: 14px;
    right: 14px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    pointer-events: none;
    gap: 12px;
    z-index: 12;
  }
  .mc-panel {
    pointer-events: auto;
    background: rgba(18, 20, 28, 0.80);
    border: 2px solid #555a64;
    box-shadow:
      inset 0 0 0 2px rgba(255, 255, 255, 0.08),
      0 6px 20px rgba(0, 0, 0, 0.45);
    padding: 10px 14px;
    backdrop-filter: blur(6px);
  }
  .title-badge h1 {
    font-family: "Courier New", Consolas, monospace;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 2.2px;
    color: #ffde59;
    text-shadow: 2px 2px 0 #2b240b;
    margin-bottom: 3px;
  }
  .title-badge p {
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    color: #c7ccd6;
    text-shadow: 1px 1px 0 #111;
  }

  .controls-cluster {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    justify-content: flex-end;
  }
  .mc-btn {
    background: #484d56;
    color: #f3f4f6;
    border: 2px solid #1e2024;
    border-top-color: #7c8391;
    border-left-color: #7c8391;
    padding: 6px 10px;
    font-family: "Courier New", Consolas, monospace;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.4px;
    cursor: pointer;
    text-shadow: 1px 1px 0 #181a1e;
    transition: transform 0.06s ease, background 0.12s ease;
  }
  .mc-btn:hover { background: #5b626e; }
  .mc-btn:active { transform: translateY(1px); }
  .mc-btn.active {
    background: #3d7a36;
    border-top-color: #73c468;
    border-left-color: #73c468;
    color: #ffffff;
  }
  .mc-btn.cta-bar {
    background: #3d8c34;
    border-top-color: #7ee372;
    border-left-color: #7ee372;
    color: #ffffff;
  }
  .mc-btn.cta-bar:hover { background: #48a33e; }

  /* Slim RPG-style Walk Mode Top Compass Bar */
  .walk-compass {
    position: fixed;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    width: min(340px, calc(100vw - 440px));
    min-width: 210px;
    height: 36px;
    background: rgba(16, 18, 26, 0.84);
    border: 2px solid #596070;
    border-top-color: #8c95a8;
    border-left-color: #8c95a8;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    pointer-events: none;
    z-index: 13;
    backdrop-filter: blur(4px);
  }
  .walk-compass::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    transform: translateX(-50%);
    background: rgba(255, 222, 89, 0.72);
    box-shadow: 0 0 6px rgba(255, 222, 89, 0.65);
  }
  .compass-marker {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    font-weight: 800;
    white-space: nowrap;
    will-change: transform, opacity;
    text-shadow: 1px 1px 0 #000;
  }
  .compass-marker.cardinal { color: #aeb6c7; letter-spacing: 0.8px; }
  .compass-marker.cardinal.north { color: #ffde59; }
  .compass-marker.landmark {
    background: rgba(28, 32, 44, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 1px 5px;
    border-radius: 3px;
    font-size: 11px;
  }
  @media (max-width: 960px) {
    .walk-compass { top: 72px; width: min(300px, calc(100vw - 28px)); }
  }

  .hud-bottom {
    position: fixed;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    pointer-events: none;
    z-index: 10;
    width: max-content;
    max-width: calc(100vw - 24px);
  }
  .hotbar {
    pointer-events: auto;
    display: flex;
    gap: 4px;
    padding: 5px;
    background: rgba(18, 18, 22, 0.85);
    border: 2px solid #595e68;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
    flex-wrap: wrap;
    justify-content: center;
  }
  .hotbar .sep {
    width: 2px;
    background: #3f434a;
    margin: 2px 3px;
  }
  .help-strip {
    background: rgba(15, 16, 20, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.14);
    padding: 5px 12px;
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    color: #d4d8e0;
    text-shadow: 1px 1px 0 #000;
    text-align: center;
  }

  .error-banner {
    position: fixed;
    inset: 0;
    display: none;
    align-items: center;
    justify-content: center;
    background: #141820;
    padding: 24px;
    text-align: center;
    z-index: 99;
  }

  /* Mode transitions: Hero Landing vs Interactive World */
  .hud-top, .hud-bottom {
    transition: opacity 0.45s ease, transform 0.45s ease;
  }
  .mc-island-root.mode-hero .hud-top {
    opacity: 0;
    transform: translateY(-14px);
    pointer-events: none;
  }
  .mc-island-root.mode-hero .hud-top * { pointer-events: none !important; }
  .mc-island-root.mode-hero .hud-bottom {
    opacity: 0;
    transform: translate(-50%, 16px);
    pointer-events: none;
  }
  .mc-island-root.mode-hero .hud-bottom * { pointer-events: none !important; }

  /* Hackathon Hero Overlay */
  .hero-overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(circle at center, rgba(10, 14, 24, 0.22) 0%, rgba(10, 14, 24, 0.56) 100%);
    transition: opacity 0.5s ease, visibility 0.5s ease;
  }
  .mc-island-root.mode-world .hero-overlay {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  .hero-card {
    max-width: 680px;
    width: 100%;
    text-align: center;
    background: transparent;
    border: none;
    box-shadow: none;
    padding: 24px 20px;
  }
  .hero-pill {
    display: inline-block;
    background: #2f5e2a;
    border: 2px solid #162914;
    border-top-color: #70c764;
    border-left-color: #70c764;
    color: #e9ffe5;
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 1.5px;
    padding: 5px 12px;
    margin-bottom: 14px;
    text-transform: uppercase;
    text-shadow: 1px 1px 0 #142612;
  }
  .hero-title {
    font-size: clamp(28px, 5vw, 48px);
    line-height: 1.08;
    letter-spacing: 2px;
    color: #ffde59;
    text-shadow: 4px 4px 0 #2d2206, 0 0 24px rgba(255, 222, 89, 0.25);
    margin-bottom: 10px;
  }
  .hero-sub {
    font-size: 14px;
    line-height: 1.55;
    color: #f4f6fa;
    max-width: 520px;
    margin: 0 auto 24px;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9), 1px 1px 0 #0b0d12;
  }

  /* Countdown Grid */
  .countdown-label {
    font-size: 11px;
    letter-spacing: 1.8px;
    color: #ffde59;
    font-weight: bold;
    margin-bottom: 10px;
    text-transform: uppercase;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9), 1px 1px 0 #0b0d12;
  }
  .countdown-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(64px, 108px));
    gap: 10px;
    justify-content: center;
    margin-bottom: 26px;
  }
  .cd-box {
    background: rgba(24, 28, 36, 0.86);
    border: 3px solid #16181e;
    border-top-color: #6b7385;
    border-left-color: #6b7385;
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.35), 0 8px 20px rgba(0, 0, 0, 0.45);
    padding: 12px 6px 10px;
  }
  .cd-val {
    font-size: clamp(24px, 3.8vw, 34px);
    font-weight: bold;
    color: #ffffff;
    text-shadow: 2px 2px 0 #111318;
    line-height: 1;
    margin-bottom: 6px;
  }
  .cd-unit {
    font-size: 10px;
    letter-spacing: 1.4px;
    color: #ffde59;
    text-transform: uppercase;
  }

  /* Hero CTA Buttons */
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    justify-content: center;
    align-items: center;
  }
  .mc-cta {
    font-family: inherit;
    font-size: 15px;
    font-weight: bold;
    letter-spacing: 0.6px;
    padding: 13px 26px;
    cursor: pointer;
    border: 3px solid #181a20;
    text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.55);
    transition: transform 0.08s ease, filter 0.15s ease;
  }
  .mc-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }
  .mc-cta:active { transform: translateY(1px); }
  .mc-cta-primary {
    background: #3d8c34;
    color: #ffffff;
    border-top-color: #7ee372;
    border-left-color: #7ee372;
    box-shadow: 0 6px 18px rgba(61, 140, 52, 0.35);
  }
  .mc-cta-secondary {
    background: #6c5234;
    color: #fff6e5;
    border-top-color: #a9865c;
    border-left-color: #a9865c;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  }
  .hero-meta {
    margin-top: 18px;
    font-size: 11px;
    color: #aeb5c4;
  }
  .hero-quicklinks {
    margin-top: 18px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }
  .hero-qlink {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    background: rgba(16, 20, 30, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.22);
    color: #e9edf5;
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    backdrop-filter: blur(4px);
    transition: border-color 0.14s ease, background 0.14s ease, transform 0.1s ease;
  }
  .hero-qlink:hover {
    background: rgba(34, 62, 32, 0.88);
    border-color: #7ee372;
    transform: translateY(-1px);
  }

  /* Registration & Landmark Modals */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(8, 10, 16, 0.78);
    backdrop-filter: blur(6px);
  }
  .modal-backdrop.open { display: flex; }
  .modal-card {
    width: 100%;
    max-width: 440px;
    background: #232730;
    border: 3px solid #636875;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
    padding: 22px;
  }
  .modal-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
  }
  .modal-head h2 {
    font-size: 18px;
    color: #ffde59;
    text-shadow: 2px 2px 0 #1f1906;
  }
  .form-row { margin-bottom: 12px; text-align: left; }
  .form-row label {
    display: block;
    font-size: 11px;
    color: #c5cbd8;
    margin-bottom: 5px;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }
  .form-row input, .form-row select {
    width: 100%;
    padding: 9px 10px;
    background: #14171d;
    color: #ffffff;
    border: 2px solid #4c5260;
    font-family: "Courier New", Consolas, monospace;
    font-size: 13px;
    outline: none;
  }
  .form-row input:focus, .form-row select:focus { border-color: #7ee372; }
  .reg-success {
    display: none;
    text-align: center;
    padding: 14px 8px 6px;
  }
  .reg-success h3 { color: #7ee372; font-size: 16px; margin-bottom: 8px; }
  .reg-success p { font-size: 13px; color: #d6dbe6; line-height: 1.5; margin-bottom: 16px; }

  /* Touch D-Pad for Mobile Walk Mode */
  .touch-dpad {
    position: fixed;
    bottom: 116px;
    left: 14px;
    right: 14px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    pointer-events: none;
    z-index: 15;
  }
  .dpad-grid {
    pointer-events: auto;
    display: grid;
    grid-template-columns: repeat(3, 44px);
    grid-template-rows: repeat(2, 44px);
    gap: 4px;
  }
  .dpad-btn {
    pointer-events: auto;
    background: rgba(24, 28, 36, 0.78);
    color: #fff;
    border: 2px solid #6b7385;
    font-family: inherit;
    font-size: 16px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    touch-action: none;
    user-select: none;
  }
  .dpad-btn:active { background: #3d7a36; }
  .jump-btn { padding: 12px 18px; font-size: 13px; letter-spacing: 0.5px; }

  /* Mobile Responsiveness */
  @media (max-width: 720px) {
    .mc-panel { backdrop-filter: none; background: rgba(18, 20, 26, 0.88); padding: 7px 10px; }
    .hud-top { top: 8px; left: 8px; right: 8px; flex-direction: column; align-items: stretch; gap: 6px; }
    .title-badge h1 { font-size: 13px; }
    .title-badge p { display: none; }
    .controls-cluster { justify-content: flex-start; gap: 4px; }
    .mc-btn { padding: 5px 7px; font-size: 11px; }
    .hud-bottom { bottom: 8px; max-width: calc(100vw - 16px); }
    .hotbar { flex-wrap: nowrap; overflow-x: auto; max-width: calc(100vw - 16px); justify-content: flex-start; }
    .hotbar .mc-btn { white-space: nowrap; flex-shrink: 0; }
    .help-strip { font-size: 10px; padding: 4px 8px; }
    .hero-card { padding: 14px 10px; }
    .hero-sub { font-size: 12px; margin-bottom: 16px; }
    .countdown-grid { grid-template-columns: repeat(4, minmax(54px, 76px)); gap: 6px; margin-bottom: 18px; }
    .cd-box { padding: 9px 4px 7px; }
    .mc-cta { padding: 11px 18px; font-size: 13px; }
    .modal-card { padding: 16px; }
  }

  /* Floating 3D Landmark Nametags */
  .landmark-tags-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 8;
    overflow: hidden;
    transition: opacity 0.35s ease;
  }
  .mc-island-root.mode-hero .landmark-tags-layer {
    opacity: 0;
    visibility: hidden;
  }
  .landmark-tag {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    background: rgba(16, 19, 26, 0.86);
    border: 2px solid #596070;
    border-top-color: #8c95a8;
    border-left-color: #8c95a8;
    color: #ffffff;
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
    text-shadow: 1px 1px 0 #000;
    white-space: nowrap;
    will-change: transform, opacity;
    transition: border-color 0.15s ease, background 0.15s ease, opacity 0.18s ease;
  }
  .landmark-tag:hover, .landmark-tag.active {
    background: rgba(34, 62, 32, 0.94);
    border-color: #7ee372;
  }
  .landmark-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    animation: mcPulse 1.6s infinite ease-in-out;
  }
  @keyframes mcPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.35); opacity: 0.65; }
  }

  /* Right-Side Glass Landmark Info Drawer (keeps left 55-60% 3D monument unobstructed!) */
  .info-drawer-wrap {
    position: fixed;
    inset: 0;
    z-index: 32;
    display: none;
    justify-content: flex-end;
    align-items: center;
    padding: 74px 16px 96px;
    pointer-events: none;
  }
  .info-drawer-wrap.open { display: flex; pointer-events: auto; }
  .info-drawer {
    width: min(440px, calc(100vw - 24px));
    max-height: calc(100vh - 172px);
    overflow-y: auto;
    background: rgba(20, 23, 32, 0.88);
    border: 3px solid #686f80;
    border-top-color: #9ba3b8;
    border-left-color: #9ba3b8;
    box-shadow: inset 0 0 0 2px rgba(0,0,0,0.3), 0 20px 54px rgba(0,0,0,0.72);
    backdrop-filter: blur(10px);
    padding: 20px;
    pointer-events: auto;
    animation: mcDrawerSlide 0.20s ease-out;
  }
  @keyframes mcDrawerSlide {
    from { opacity: 0; transform: translateX(22px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .info-badge {
    display: inline-block;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 1.4px;
    padding: 3px 8px;
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.2);
    margin-bottom: 8px;
  }
  .info-sub { font-size: 12px; color: #c5cbd8; line-height: 1.5; margin-bottom: 14px; }
  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 16px;
  }
  .info-item {
    background: rgba(16, 19, 28, 0.85);
    border: 2px solid #353b48;
    padding: 10px 12px;
    text-align: left;
  }
  .info-item h4 { font-size: 12px; color: #ffde59; margin-bottom: 4px; }
  .info-item p { font-size: 11px; color: #d0d6e2; line-height: 1.45; }
  .info-link {
    display: inline-block;
    margin-top: 6px;
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    font-weight: 700;
    color: #7ee372;
    text-decoration: none;
  }
  .info-link:hover { text-decoration: underline; }
  .timeline-list {
    position: relative;
    padding-left: 18px;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .timeline-list::before {
    content: "";
    position: absolute;
    left: 5px;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: rgba(255, 222, 89, 0.35);
  }
  .timeline-row { position: relative; display: flex; align-items: flex-start; gap: 10px; }
  .timeline-dot {
    position: absolute;
    left: -17px;
    top: 4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 2px solid #161820;
    box-shadow: 0 0 8px rgba(255, 222, 89, 0.45);
  }
  .timeline-body {
    background: rgba(16, 19, 28, 0.82);
    border: 1px solid #353b48;
    padding: 8px 11px;
    width: 100%;
    text-align: left;
  }
  .timeline-body h4 { font-size: 12px; color: #ffde59; margin-bottom: 3px; }
  .timeline-body p { font-size: 11px; color: #d0d6e2; line-height: 1.4; }
  .sponsor-cta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    padding: 10px 12px;
    background: rgba(14, 18, 26, 0.88);
    border: 1px solid rgba(92, 225, 230, 0.3);
    margin-bottom: 14px;
  }
  .sponsor-logos { display: flex; flex-wrap: wrap; gap: 6px; }
  .sponsor-chip {
    font-family: "Courier New", Consolas, monospace;
    font-size: 10px;
    font-weight: 700;
    padding: 3px 7px;
    background: rgba(92, 225, 230, 0.12);
    border: 1px solid rgba(92, 225, 230, 0.32);
    color: #cff8fa;
  }
  .tour-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 6px 14px;
    background: rgba(18, 22, 32, 0.9);
    border: 2px solid #7ee372;
    color: #fff;
    font-family: "Courier New", Consolas, monospace;
    font-size: 12px;
    font-weight: 700;
    pointer-events: auto;
    box-shadow: 0 6px 20px rgba(0,0,0,0.55);
  }
  .tour-progress-bar {
    width: 84px;
    height: 6px;
    background: rgba(255,255,255,0.16);
    overflow: hidden;
  }
  .tour-progress-fill {
    height: 100%;
    background: #7ee372;
    transition: width 0.12s linear;
  }
  .info-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  @media (max-width: 580px) { .info-grid { grid-template-columns: 1fr; } }

  /* Walk-Mode Proximity Auto-Prompt Toast */
  .proximity-toast {
    position: fixed;
    bottom: 116px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 16;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 14px;
    background: rgba(16, 20, 26, 0.92);
    border: 2px solid #596070;
    border-top-color: #ffde59;
    border-left-color: #ffde59;
    color: #ffffff;
    font-family: "Courier New", Consolas, monospace;
    font-size: 12px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
    text-shadow: 1px 1px 0 #000;
    white-space: nowrap;
    animation: mcToastPop 0.18s ease-out;
  }
  .proximity-toast:hover { background: rgba(34, 62, 32, 0.95); border-color: #7ee372; }
  .keycap {
    display: inline-block;
    padding: 2px 6px;
    background: #2f3542;
    border: 2px solid #16181e;
    border-top-color: #8c95a8;
    border-left-color: #8c95a8;
    color: #ffde59;
    font-size: 11px;
  }
  @keyframes mcToastPop {
    from { opacity: 0; transform: translate(-50%, 8px); }
    to   { opacity: 1; transform: translate(-50%, 0); }
  }

  /* Collapsible Right-Side Settings Drawer */
  .settings-drawer {
    position: fixed;
    top: 72px;
    right: 14px;
    width: 260px;
    max-width: calc(100vw - 28px);
    background: rgba(18, 20, 26, 0.92);
    border: 2px solid #555a64;
    border-top-color: #8c95a8;
    border-left-color: #8c95a8;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65);
    padding: 14px;
    z-index: 25;
    transform: translateX(calc(100% + 28px));
    opacity: 0;
    pointer-events: none;
    transition: transform 0.22s ease, opacity 0.22s ease;
  }
  .settings-drawer.open { transform: translateX(0); opacity: 1; pointer-events: auto; }
  .mc-island-root.mode-hero .settings-drawer {
    opacity: 0;
    pointer-events: none;
    transform: translateX(calc(100% + 28px));
  }
  .settings-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #353a46;
  }
  .settings-head span {
    font-family: "Courier New", Consolas, monospace;
    font-size: 13px;
    font-weight: 800;
    color: #ffde59;
    letter-spacing: 0.8px;
  }
  .settings-group { margin-bottom: 12px; }
  .settings-group:last-child { margin-bottom: 0; }
  .settings-label {
    font-family: "Courier New", Consolas, monospace;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #9ca4b4;
    margin-bottom: 6px;
  }
  .settings-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
  .settings-drawer .mc-btn {
    font-family: "Courier New", Consolas, monospace;
    font-size: 12px;
    letter-spacing: 0.5px;
    padding: 6px 8px;
  }
  .settings-stack { display: flex; flex-direction: column; gap: 6px; }
  .walk-crosshair {
    position: fixed;
    top: 50%;
    left: 50%;
    width: 18px;
    height: 18px;
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 14;
  }
  .walk-crosshair::before, .walk-crosshair::after {
    content: "";
    position: absolute;
    background: rgba(255, 255, 255, 0.88);
    box-shadow: 0 0 2px rgba(0, 0, 0, 0.85);
  }
  .walk-crosshair::before { left: 8px; top: 2px; width: 2px; height: 14px; }
  .walk-crosshair::after { top: 8px; left: 2px; height: 2px; width: 14px; }
  .pass-chip {
    margin-top: 6px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: rgba(34, 62, 32, 0.88);
    border: 2px solid #7ee372;
    color: #e9ffe5;
    font-family: "Courier New", Consolas, monospace;
    font-size: 11px;
    font-weight: bold;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
  }
  .settings-range { width: 100%; accent-color: #7ee372; cursor: pointer; }
`;

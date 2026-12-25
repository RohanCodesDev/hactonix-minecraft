export const MC_ISLAND_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Lexend:wght@600;700;800&family=Pixelify+Sans:wght@400..700&display=swap');
  .mc-island-root,
  .mc-island-root * {
    box-sizing: border-box;
  }
  .mc-island-root h1,
  .mc-island-root h2,
  .mc-island-root h4,
  .mc-island-root p {
    margin: 0;
  }
  .mc-island-root {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    touch-action: none;
    overscroll-behavior: none;
    background: #08090b;
    font-family: "Lexend", system-ui, -apple-system, "Segoe UI", sans-serif;
    color: #fafafa;
    -webkit-font-smoothing: antialiased;
    user-select: none;
    -webkit-user-select: none;
  }
  canvas#gl {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
  }
  canvas#gl:active { cursor: grabbing; }

  /* Procedural Dark Stone Brick Surface matching hacktonix-27.pages.dev */
  .mc-panel,
  .hotbar,
  .info-drawer,
  .modal-card,
  .settings-drawer,
  .walk-compass,
  .proximity-toast,
  .tour-pill {
    background-color: #101114;
    background-image:
      linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(0, 0, 0, 0.32) 100%),
      repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.42) 0px, rgba(0, 0, 0, 0.42) 2px, transparent 2px, transparent 16px),
      repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.025) 0px, rgba(255, 255, 255, 0.025) 1px, transparent 1px, transparent 32px);
    border: 2px solid #000000;
    border-top-color: #57534e;
    border-left-color: #44403c;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      inset 0 -2px 0 rgba(0, 0, 0, 0.72),
      0 6px 0 rgba(0, 0, 0, 0.65);
    border-radius: 2px;
  }

  /* Crisp Solid Gold Headers (preserves full emoji color & high legibility) */
  .info-heading {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 20px;
    line-height: 1.2;
  }
  .info-heading-icon {
    font-size: 21px;
    line-height: 1;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8));
  }
  .mc-gold-title {
    font-family: "Lexend", system-ui, sans-serif;
    font-weight: 800;
    letter-spacing: 0.2px;
    color: #ffe27a;
    text-shadow: 0 2px 0 #000, 0 0 16px rgba(255, 196, 61, 0.35);
  }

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
    padding: 9px 14px;
  }
  .title-badge h1 {
    font-family: "Pixelify Sans", monospace;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 1.6px;
    color: #ffe074;
    text-shadow: 0 2px 0 #000, 0 0 14px rgba(255, 185, 45, 0.4);
    margin-bottom: 2px;
  }
  .title-badge p {
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.2px;
    color: #e4e4e7;
    text-shadow: 1px 1px 0 #000;
  }

  .controls-cluster {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    justify-content: flex-end;
  }
  .mc-btn {
    background: #1d1b1a;
    color: #fafafa;
    border: 2px solid #000000;
    border-top-color: #87807a;
    border-left-color: #6b6560;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.82);
    padding: 6px 11px;
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    cursor: pointer;
    text-shadow: 1px 1px 0 #000;
    transition: transform 0.06s ease, background 0.12s ease, border-color 0.12s ease;
  }
  .mc-btn:hover { background: #262321; border-top-color: #a8a29e; }
  .mc-btn:active { transform: translateY(2px); box-shadow: none; }
  .mc-btn.active {
    background: #5d8f28;
    border-top-color: #84cc3b;
    border-left-color: #72b62d;
    border-bottom-color: #385915;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 3px 0 #1e3309;
    color: #ffffff;
  }
  .mc-btn.cta-bar {
    background: #5d8f28;
    border-top-color: #84cc3b;
    border-left-color: #72b62d;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 3px 0 #1e3309;
    color: #ffffff;
  }
  .mc-btn.cta-bar:hover { background: #6da630; }
  .mc-btn.amber-cta {
    background: #d98a22;
    color: #140d04;
    text-shadow: none;
    border-color: #000;
    border-top-color: #fbbf24;
    border-left-color: #f59e0b;
    box-shadow: 0 3px 0 #451a03;
  }
  .mc-btn.amber-cta:hover { background: #e8a33a; }

  /* Slim RPG-style Walk Mode Top Compass Bar */
  .walk-compass {
    position: fixed;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    width: min(340px, calc(100% - 440px));
    min-width: 190px;
    height: 36px;
    overflow: hidden;
    pointer-events: none;
    z-index: 13;
  }
  .walk-compass::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    transform: translateX(-50%);
    background: rgba(255, 213, 107, 0.85);
    box-shadow: 0 0 8px rgba(245, 158, 11, 0.7);
  }
  .compass-marker {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: "Pixelify Sans", monospace;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    will-change: transform, opacity;
    text-shadow: 1px 1px 0 #000;
  }
  .compass-marker.cardinal { color: #a8a29e; letter-spacing: 0.8px; }
  .compass-marker.cardinal.north { color: #ffd56b; }
  .compass-marker.landmark {
    background: rgba(16, 17, 20, 0.92);
    border: 1px solid rgba(255, 213, 107, 0.35);
    padding: 1px 5px;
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
    max-width: calc(100% - 24px);
  }
  .hotbar {
    pointer-events: auto;
    display: flex;
    gap: 5px;
    padding: 6px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .hotbar .sep {
    width: 2px;
    background: #292524;
    margin: 2px 3px;
  }
  .help-strip {
    background: rgba(12, 13, 16, 0.92);
    border: 1px solid rgba(255, 213, 107, 0.35);
    padding: 5px 12px;
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 11px;
    font-weight: 500;
    color: #f4f4f5;
    text-shadow: 1px 1px 0 #000;
    text-align: center;
  }
  .help-strip b { color: #ffe074; }

  .error-banner {
    position: fixed;
    inset: 0;
    display: none;
    align-items: center;
    justify-content: center;
    background: #08090b;
    padding: 24px;
    text-align: center;
    z-index: 99;
  }

  /* Mode transitions */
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

  /* Optional Hero Overlay (?mode=hero) */
  .hero-overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(circle at center, rgba(8, 9, 11, 0.35) 0%, rgba(4, 4, 6, 0.82) 100%);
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
    padding: 24px 20px;
  }
  .hero-pill {
    display: inline-block;
    background: #1a1817;
    border: 2px solid #000;
    border-top-color: #f59e0b;
    border-left-color: #f59e0b;
    color: #ffd56b;
    font-family: "Pixelify Sans", monospace;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
    padding: 5px 14px;
    margin-bottom: 14px;
    text-transform: uppercase;
    box-shadow: 0 3px 0 #000;
  }
  .hero-title {
    font-family: "Pixelify Sans", monospace;
    font-size: clamp(34px, 6vw, 58px);
    font-weight: 700;
    line-height: 1.04;
    letter-spacing: 3px;
    color: #d6d3d1;
    -webkit-text-stroke: 2px #000;
    text-shadow: 0 5px 0 #000, 0 0 28px rgba(245, 158, 11, 0.35);
    margin-bottom: 10px;
  }
  .hero-sub {
    font-family: "Roboto Condensed", sans-serif;
    font-size: 15px;
    line-height: 1.5;
    color: #d6d3d1;
    max-width: 520px;
    margin: 0 auto 22px;
    text-shadow: 0 2px 4px #000;
  }
  .countdown-label {
    font-family: "Pixelify Sans", monospace;
    font-size: 12px;
    letter-spacing: 0.38em;
    color: #fcd34d;
    font-weight: 700;
    margin-bottom: 14px;
    text-transform: uppercase;
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.9);
  }
  .countdown-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(64px, 108px));
    gap: 10px;
    justify-content: center;
    margin-bottom: 24px;
  }
  .cd-box {
    background: #141518;
    border: 2px solid #000;
    border-top-color: #57534e;
    border-left-color: #57534e;
    box-shadow: 0 4px 0 #000;
    padding: 12px 6px 10px;
  }
  .cd-val {
    font-family: "Lexend", sans-serif;
    font-size: clamp(24px, 3.6vw, 32px);
    font-weight: 800;
    color: #ffd56b;
    text-shadow: 0 2px 0 #000;
    line-height: 1;
    margin-bottom: 6px;
  }
  .cd-unit {
    font-family: "Pixelify Sans", monospace;
    font-size: 10px;
    letter-spacing: 1.4px;
    color: #a8a29e;
    text-transform: uppercase;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    justify-content: center;
    align-items: center;
  }
  .mc-cta {
    font-family: "Roboto Condensed", sans-serif;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 12px 26px;
    cursor: pointer;
    border: 2px solid #000;
    text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.8);
    transition: transform 0.06s ease, filter 0.14s ease;
  }
  .mc-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }
  .mc-cta:active { transform: translateY(2px); box-shadow: none !important; }
  .mc-cta-primary {
    background: #5d8f28;
    color: #ffffff;
    border-top-color: #84cc3b;
    border-left-color: #72b62d;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 0 #1e3309;
  }
  .mc-cta-secondary {
    background: #1a1817;
    color: #fcd34d;
    border-top-color: #78716c;
    border-left-color: #57534e;
    box-shadow: 0 4px 0 rgba(0, 0, 0, 0.85);
  }
  .hero-meta {
    margin-top: 16px;
    font-family: "Pixelify Sans", monospace;
    font-size: 12px;
    letter-spacing: 1px;
    color: #d6d3d1;
  }
  .hero-quicklinks {
    margin-top: 16px;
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
    background: #141518;
    border: 2px solid #000;
    border-top-color: #57534e;
    border-left-color: #57534e;
    color: #e7e5e4;
    font-family: "Roboto Condensed", sans-serif;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    cursor: pointer;
    box-shadow: 0 3px 0 #000;
    transition: border-color 0.14s ease, background 0.14s ease, transform 0.08s ease;
  }
  .hero-qlink:hover {
    background: #5d8f28;
    border-top-color: #84cc3b;
    color: #fff;
  }

  /* Registration & Landmark Drawers */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(6, 7, 9, 0.84);
  }
  .modal-backdrop.open { display: flex; }
  .modal-card {
    width: 100%;
    max-width: 440px;
    padding: 22px;
  }
  .modal-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
  }
  .modal-head h2 {
    font-family: "Pixelify Sans", monospace;
    font-size: 22px;
    font-weight: 700;
    color: #ffd56b;
    text-shadow: 0 2px 0 #000, 0 0 18px rgba(255, 185, 45, 0.3);
  }
  .form-row { margin-bottom: 12px; text-align: left; }
  .form-row label {
    display: block;
    font-size: 11px;
    font-weight: 700;
    color: #fcd34d;
    margin-bottom: 5px;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }
  .form-row input, .form-row select {
    width: 100%;
    padding: 9px 10px;
    background: #08090b;
    color: #f4f4f5;
    border: 2px solid #44403c;
    font-family: "Roboto Condensed", sans-serif;
    font-size: 14px;
    outline: none;
  }
  .form-row input:focus, .form-row select:focus { border-color: #f59e0b; }
  .reg-success {
    display: none;
    text-align: center;
    padding: 14px 8px 6px;
  }
  .reg-success h3 { color: #84cc3b; font-family: "Pixelify Sans", monospace; font-size: 18px; margin-bottom: 8px; }
  .reg-success p { font-size: 14px; color: #d6d3d1; line-height: 1.5; margin-bottom: 16px; }

  /* Touch D-Pad */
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
    background: #1a1817;
    color: #fff;
    border: 2px solid #000;
    border-top-color: #78716c;
    border-left-color: #57534e;
    font-family: inherit;
    font-size: 16px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    touch-action: none;
    user-select: none;
  }
  .dpad-btn:active { background: #5d8f28; }
  .jump-btn { padding: 12px 18px; font-size: 13px; letter-spacing: 0.5px; }

  /* Mobile Auto-Landscape Lock + Compact Landscape HUD */
  @media (pointer: coarse) and (orientation: portrait) and (max-width: 900px) {
    .mc-island-root {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vh;
      width: 100dvh;
      height: 100vw;
      height: 100dvw;
      transform-origin: top left;
      transform: rotate(90deg) translateY(-100%);
      z-index: 50;
    }
  }
  @media (max-width: 720px) {
    .mc-panel { padding: 7px 10px; }
    .mc-btn { padding: 5px 8px; font-size: 11px; }
    .hud-bottom { bottom: 8px; max-width: calc(100% - 16px); }
    .hotbar { flex-wrap: nowrap; overflow-x: auto; max-width: 100%; justify-content: flex-start; }
    .hotbar .mc-btn { white-space: nowrap; flex-shrink: 0; }
    .hero-card { padding: 14px 10px; }
    .hero-sub { font-size: 13px; margin-bottom: 16px; }
    .countdown-grid { grid-template-columns: repeat(4, minmax(54px, 76px)); gap: 6px; margin-bottom: 18px; }
    .cd-box { padding: 9px 4px 7px; }
    .mc-cta { padding: 10px 18px; font-size: 13px; }
    .modal-card { padding: 16px; }
  }
  @media (max-height: 520px), (pointer: coarse) and (orientation: portrait) and (max-width: 900px) {
    .hud-top { top: 8px; left: 10px; right: 10px; flex-direction: row; align-items: center; gap: 8px; }
    .mc-panel { padding: 5px 8px; }
    .mc-btn { padding: 5px 8px; font-size: 10.5px; }
    .walk-compass { top: 8px; height: 32px; width: min(260px, calc(100% - 360px)); min-width: 140px; }
    .hud-bottom { bottom: 6px; max-width: calc(100% - 16px); }
    .hotbar { padding: 4px; gap: 4px; flex-wrap: nowrap; overflow-x: auto; max-width: 100%; }
    .hotbar .mc-btn { white-space: nowrap; flex-shrink: 0; padding: 5px 8px; font-size: 10.5px; }
    .touch-dpad { bottom: 54px; left: 12px; right: 12px; }
    .dpad-grid { grid-template-columns: repeat(3, 38px); grid-template-rows: repeat(2, 38px); gap: 3px; }
    .jump-btn { padding: 10px 14px; font-size: 11px; }
    .settings-drawer { top: 52px; right: 10px; width: 256px; max-height: calc(100% - 110px); overflow-y: auto; padding: 11px; }
    .info-drawer-wrap { padding: 52px 10px 58px; }
    .info-drawer { width: min(390px, calc(100% - 20px)); max-height: calc(100% - 110px); padding: 14px; }
    .proximity-toast { bottom: 56px; padding: 6px 12px; font-size: 11.5px; }
    .tour-pill { top: 50px; padding: 4px 10px; font-size: 11px; }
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
    background: #141518;
    border: 2px solid #000;
    border-top-color: #78716c;
    border-left-color: #57534e;
    color: #f4f4f5;
    font-family: "Lexend", sans-serif;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.88);
    text-shadow: 1px 1px 0 #000;
    white-space: nowrap;
    will-change: transform, opacity;
    transition: border-color 0.15s ease, background 0.15s ease, opacity 0.18s ease;
  }
  .landmark-tag:hover, .landmark-tag.active {
    background: #5d8f28;
    border-top-color: #84cc3b;
    border-color: #84cc3b;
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

  /* Right-Side Dark Stone-Slab Landmark Drawer */
  .info-drawer-wrap {
    position: fixed;
    inset: 0;
    z-index: 32;
    display: none;
    justify-content: flex-end;
    align-items: flex-start;
    padding: 74px 16px 134px;
    pointer-events: none;
  }
  .info-drawer-wrap.open { display: flex; }
  .info-drawer {
    width: min(450px, calc(100% - 24px));
    max-height: calc(100% - 208px);
    overflow-y: auto;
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
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 1.2px;
    padding: 3px 9px;
    background: #17191f;
    border: 1px solid rgba(255, 213, 107, 0.42);
    margin-bottom: 8px;
  }
  .info-sub { font-size: 13px; color: #f4f4f5; line-height: 1.5; margin-bottom: 14px; font-weight: 500; }
  .prize-hero-banner {
    background: #17191f;
    border: 2px solid #000;
    border-top-color: #fbbf24;
    box-shadow: inset 0 0 24px rgba(245, 158, 11, 0.12), 0 4px 0 #000;
    padding: 12px 14px;
    text-align: center;
    margin-bottom: 12px;
  }
  .prize-hero-label {
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 1.6px;
    color: #e4e4e7;
    text-transform: uppercase;
    margin-bottom: 4px;
  }
  .prize-hero-amount {
    font-family: "Lexend", sans-serif;
    font-size: 36px;
    font-weight: 800;
    color: #ffe074;
    text-shadow: 0 0 20px rgba(255, 185, 45, 0.5), 0 3px 0 #000;
    line-height: 1.05;
  }
  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 16px;
  }
  .info-item {
    background: #17191f;
    border: 2px solid #2b2d36;
    border-top-color: #525563;
    padding: 10px 12px;
    text-align: left;
  }
  .info-item h4 {
    font-family: "Lexend", sans-serif;
    font-size: 12.5px;
    font-weight: 700;
    color: #ffe074;
    margin-bottom: 5px;
  }
  .info-item p { font-size: 12.5px; color: #f4f4f5; line-height: 1.48; font-weight: 400; }
  .info-link {
    display: inline-block;
    margin-top: 6px;
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 11.5px;
    font-weight: 700;
    color: #8ee546;
    text-decoration: none;
  }
  .info-link:hover { text-decoration: underline; color: #ffe074; }
  .timeline-list {
    position: relative;
    padding-left: 18px;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .timeline-list::before {
    content: "";
    position: absolute;
    left: 5px;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: rgba(251, 191, 36, 0.45);
  }
  .timeline-row { position: relative; display: flex; align-items: flex-start; gap: 10px; }
  .timeline-dot {
    position: absolute;
    left: -17px;
    top: 6px;
    width: 10px;
    height: 10px;
    border: 2px solid #000;
    box-shadow: 0 0 8px rgba(255, 185, 45, 0.65);
  }
  .timeline-body {
    background: #17191f;
    border: 2px solid #2b2d36;
    border-top-color: #525563;
    padding: 9px 12px;
    width: 100%;
    text-align: left;
  }
  .timeline-body h4 { font-family: "Lexend", sans-serif; font-size: 12.5px; color: #ffe074; margin-bottom: 4px; }
  .timeline-body p { font-size: 12.5px; color: #f4f4f5; line-height: 1.45; }
  .sponsor-cta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    padding: 10px 12px;
    background: #17191f;
    border: 2px solid #2b2d36;
    border-top-color: #fbbf24;
    margin-bottom: 14px;
  }
  .sponsor-logos { display: flex; flex-wrap: wrap; gap: 5px; }
  .sponsor-chip {
    font-family: "Lexend", sans-serif;
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 8px;
    background: #23262f;
    border: 1px solid rgba(251, 191, 36, 0.55);
    color: #ffe27a;
  }
  .tour-pill {
    position: fixed;
    top: 68px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 16;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 6px 14px;
    color: #fff;
    font-family: "Pixelify Sans", monospace;
    font-size: 12px;
    font-weight: 700;
    pointer-events: auto;
  }
  .tour-progress-bar {
    width: 84px;
    height: 6px;
    background: #292524;
    overflow: hidden;
  }
  .tour-progress-fill {
    height: 100%;
    background: #6da630;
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
    border-top-color: #f59e0b;
    border-left-color: #f59e0b;
    color: #ffffff;
    font-family: "Roboto Condensed", sans-serif;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    text-shadow: 1px 1px 0 #000;
    white-space: nowrap;
    animation: mcToastPop 0.18s ease-out;
  }
  .proximity-toast:hover { background: #5d8f28; border-top-color: #84cc3b; }
  .keycap {
    display: inline-block;
    padding: 2px 6px;
    background: #1a1817;
    border: 2px solid #000;
    border-top-color: #78716c;
    border-left-color: #57534e;
    color: #ffd56b;
    font-family: "Pixelify Sans", monospace;
    font-size: 11px;
  }
  @keyframes mcToastPop {
    from { opacity: 0; transform: translate(-50%, 8px); }
    to   { opacity: 1; transform: translate(-50%, 0); }
  }

  /* Collapsible Right-Side Settings Dropdown with Waterfall Cascade Animation */
  .settings-drawer {
    position: fixed;
    top: 72px;
    right: 14px;
    width: 268px;
    max-width: calc(100% - 28px);
    padding: 14px;
    z-index: 25;
    transform-origin: top right;
    transform: translateY(-16px) scaleY(0.88);
    clip-path: inset(0 0 100% 0);
    opacity: 0;
    pointer-events: none;
    transition:
      transform 0.30s cubic-bezier(0.22, 1, 0.36, 1),
      clip-path 0.30s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.22s ease;
  }
  .settings-drawer.open {
    transform: translateY(0) scaleY(1);
    clip-path: inset(0 0 0 0);
    opacity: 1;
    pointer-events: auto;
  }
  .mc-island-root.mode-hero .settings-drawer {
    opacity: 0;
    pointer-events: none;
    transform: translateY(-16px) scaleY(0.88);
    clip-path: inset(0 0 100% 0);
  }
  .settings-drawer .settings-group {
    opacity: 0;
    transform: translateY(-10px);
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
  }
  .settings-drawer.open .settings-group { opacity: 1; transform: translateY(0); }
  .settings-drawer.open .settings-group:nth-of-type(1) { transition-delay: 0.04s; }
  .settings-drawer.open .settings-group:nth-of-type(2) { transition-delay: 0.10s; }
  .settings-drawer.open .settings-group:nth-of-type(3) { transition-delay: 0.16s; }
  .settings-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 2px solid #292524;
  }
  .settings-head span {
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 13px;
    font-weight: 800;
    color: #ffe074;
    letter-spacing: 0.6px;
  }
  .settings-group { margin-bottom: 12px; }
  .settings-group:last-child { margin-bottom: 0; }
  .settings-label {
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.9px;
    color: #e4e4e7;
    margin-bottom: 6px;
  }
  .settings-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
  .settings-drawer .mc-btn {
    font-family: "Lexend", system-ui, sans-serif;
    font-size: 11.5px;
    letter-spacing: 0.3px;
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
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 0 2px #000;
  }
  .walk-crosshair::before { left: 8px; top: 2px; width: 2px; height: 14px; }
  .walk-crosshair::after { top: 8px; left: 2px; height: 2px; width: 14px; }
  .pass-chip {
    margin-top: 6px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: #5d8f28;
    border: 2px solid #000;
    border-top-color: #84cc3b;
    color: #ffffff;
    font-family: "Pixelify Sans", monospace;
    font-size: 11px;
    font-weight: 700;
    box-shadow: 0 3px 0 #1e3309;
  }
  .settings-range { width: 100%; accent-color: #f59e0b; cursor: pointer; }
`;

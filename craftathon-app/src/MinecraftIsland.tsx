"use client";

import React, { useEffect, useRef, useState } from "react";
import { sfx } from "./island/audio";
import { HeroOverlay, LandmarkInfoModal, RegistrationModal } from "./island/components/HeroAndModals";
import { SettingsDrawer } from "./island/components/SettingsDrawer";
import { WalkCompass } from "./island/components/WalkCompass";
import { initMinecraftWorld } from "./island/engine";
import { MC_ISLAND_CSS } from "./island/styles";
import {
  LANDMARKS,
  type CamPresetKey,
  type EngineActions,
  type EngineState,
  type LandmarkDef,
  type LandmarkId,
  type MinecraftIslandProps,
  type RegistrationData,
  type SiteMode,
  type TimeMode,
  type WeatherMode,
} from "./island/types";

export type {
  CamPresetKey,
  LandmarkDef,
  LandmarkId,
  MinecraftIslandProps,
  RegistrationData,
  SiteMode,
  TimeMode,
  WeatherMode,
};

function sanitizeNavUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch { /* ignore */ }
  return null;
}

function parseWorldLaunchParams() {
  if (typeof window === "undefined") {
    return {
      siteMode: "world" as SiteMode,
      landmark: null as LandmarkId | null,
      walkMode: false,
      timeMode: null as TimeMode | null,
      weatherMode: null as WeatherMode | null,
      returnUrl: null as string | null,
      registerUrl: null as string | null,
      hasExternalReferrer: false,
    };
  }
  const q = new URLSearchParams(window.location.search);
  const modeQ = q.get("mode")?.toLowerCase();
  const siteMode: SiteMode = modeQ === "hero" ? "hero" : "world";
  const lmQ = q.get("landmark")?.toLowerCase();
  const landmark = LANDMARKS.some((l) => l.id === lmQ) ? (lmQ as LandmarkId) : null;
  const walkQ = q.get("walk")?.toLowerCase();
  const walkMode = walkQ === "1" || walkQ === "true";
  const timeQ = q.get("time")?.toLowerCase();
  const timeMode = (["day", "sunset", "night", "cycle"] as const).includes(timeQ as TimeMode) ? (timeQ as TimeMode) : null;
  const weatherQ = q.get("weather")?.toLowerCase();
  const weatherMode = (["clear", "rain", "sakura", "mist"] as const).includes(weatherQ as WeatherMode) ? (weatherQ as WeatherMode) : null;
  const returnUrl = sanitizeNavUrl(q.get("returnUrl"));
  const registerUrl = sanitizeNavUrl(q.get("registerUrl"));
  let hasExternalReferrer = false;
  try {
    if (document.referrer) hasExternalReferrer = new URL(document.referrer).origin !== window.location.origin;
  } catch { /* ignore */ }
  return { siteMode, landmark, walkMode, timeMode, weatherMode, returnUrl, registerUrl, hasExternalReferrer };
}

export default function MinecraftIsland({
  title = "HACKTONIX 27",
  badge = "36-Hour Global Hackathon • Jan 24–26",
  subtitle = "Mine ideas, craft bold prototypes, and ship something unforgettable. Join builders, designers, and makers on Hacktonix Island.",
  targetDate = "2027-01-24T09:00:00",
  prizeText = "Free Entry • $10,000+ Prize Pool • Solo or Teams up to 4",
  initialSiteMode,
  mainSiteUrl,
  registerUrl,
  onBackToMainSite,
  onRegisterRedirect,
  onRegister,
}: MinecraftIslandProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actionsRef = useRef<EngineActions | null>(null);
  const tagRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const compassRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const titleBadgeRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const drawerOpenRef = useRef(false);

  const [launch] = useState(parseWorldLaunchParams);
  const startMode = initialSiteMode ?? launch.siteMode;
  const resolvedReturnUrl = sanitizeNavUrl(mainSiteUrl ?? null) ?? launch.returnUrl;
  const resolvedRegisterUrl =
    sanitizeNavUrl(registerUrl ?? null) ??
    launch.registerUrl ??
    (resolvedReturnUrl ? `${resolvedReturnUrl.replace(/#.*$/, "")}#register` : null);

  const [siteMode, setSiteMode] = useState<SiteMode>(startMode);
  const [timeMode, setTimeMode] = useState<TimeMode>(launch.timeMode ?? "day");
  const [weatherMode, setWeatherMode] = useState<WeatherMode>(launch.weatherMode ?? "clear");
  const [autoOrbit, setAutoOrbit] = useState(!launch.landmark && !launch.walkMode);
  const [walkMode, setWalkMode] = useState(startMode === "world" && launch.walkMode);
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gfxTier, setGfxTier] = useState<"enhanced" | "balanced">("balanced");
  const [gfxPref, setGfxPref] = useState<"auto" | "high" | "fast">("auto");
  const [lookSens, setLookSens] = useState(1.0);
  const [savedPass, setSavedPass] = useState<string | null>(() => {
    try { return typeof window !== "undefined" ? window.localStorage.getItem("hacktonix_builder_pass") : null; } catch { return null; }
  });
  const [relicCount, setRelicCount] = useState(0);
  const [relicTotal, setRelicTotal] = useState(5);
  const [explorerBanner, setExplorerBanner] = useState(false);
  const [customBlockCount, setCustomBlockCount] = useState(0);
  const [activeLandmark, setActiveLandmark] = useState<LandmarkId | null>(startMode === "world" ? launch.landmark : null);
  const [nearLandmark, setNearLandmark] = useState<LandmarkId | null>(null);
  const nearLandmarkRef = useRef<LandmarkId | null>(null);
  const [activePreset, setActivePreset] = useState<CamPresetKey>(() => {
    if (startMode === "world" && launch.landmark) {
      return LANDMARKS.find((l) => l.id === launch.landmark)?.preset ?? "overview";
    }
    return "overview";
  });
  const [tourActive, setTourActive] = useState(false);
  const [tourProgress, setTourProgress] = useState(0);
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
    weatherMode,
    autoOrbit,
    walkMode,
    gfxPref,
    lookSens,
  });

  useEffect(() => {
    engineStateRef.current = { siteMode, timeMode, weatherMode, autoOrbit, walkMode, gfxPref, lookSens };
  }, [siteMode, timeMode, weatherMode, autoOrbit, walkMode, gfxPref, lookSens]);

  const handleBackHomeRef = useRef<() => void>(() => {});
  const initLaunchRef = useRef({ startMode, walkMode: launch.walkMode, landmark: launch.landmark });

  const handleBackHome = () => {
    sfx.click();
    if (onBackToMainSite) { onBackToMainSite(); return; }
    if (resolvedReturnUrl) { window.location.assign(resolvedReturnUrl); return; }
    if (launch.hasExternalReferrer) { window.history.back(); return; }
    setWalkMode(false);
    setTourActive(false);
    setActiveLandmark(null);
    setSettingsOpen(false);
    setSiteMode("hero");
    setActivePreset("overview");
    setAutoOrbit(true);
    actionsRef.current?.returnToHero();
  };
  useEffect(() => {
    handleBackHomeRef.current = handleBackHome;
  });

  const [isTouchDevice] = useState(() =>
    typeof window !== "undefined" &&
    (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || "ontouchstart" in window || navigator.maxTouchPoints > 0)
  );

  useEffect(() => {
    sfx.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    sfx.musicEnabled = musicOn;
  }, [musicOn]);

  useEffect(() => {
    sfx.volume = volume;
  }, [volume]);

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
    return initMinecraftWorld(
      canvas,
      engineStateRef,
      tagRefs,
      compassRefs,
      { titleBadge: titleBadgeRef, controls: controlsRef, drawerOpen: drawerOpenRef },
      {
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
        onExitToHero: () => handleBackHomeRef.current(),
        onWebGLError: () => setWebglError(true),
        onRegisterActions: (actions) => {
          actionsRef.current = actions;
          const init = initLaunchRef.current;
          if (init.startMode === "world") {
            if (init.walkMode) actions.resetPlayerForWalk();
            else if (init.landmark) {
              const lm = LANDMARKS.find((l) => l.id === init.landmark);
              if (lm) actions.applyPreset(lm.preset);
            }
          }
        },
        onQualityChange: (q) => setGfxTier(q),
        onTourProgress: (active, prog) => { setTourActive(active); setTourProgress(prog); },
      }
    );
  }, []);

  const openLandmark = (lm: LandmarkDef) => {
    sfx.cardOpen();
    if (walkMode) setWalkMode(false);
    setTourActive(false);
    setAutoOrbit(false);
    setActivePreset(lm.preset);
    actionsRef.current?.applyPreset(lm.preset);
    setActiveLandmark(lm.id);
  };

  const handleQuickJumpLandmark = (lm: LandmarkDef) => {
    sfx.click();
    setSiteMode("world");
    actionsRef.current?.enterWorld();
    openLandmark(lm);
  };

  const handleEnterWorld = () => {
    sfx.click();
    setSiteMode("world");
    actionsRef.current?.enterWorld();
  };

  useEffect(() => {
    drawerOpenRef.current = settingsOpen || activeLandmark !== null;
  }, [settingsOpen, activeLandmark]);

  const handleRegisterCta = () => {
    sfx.click();
    if (onRegisterRedirect) { onRegisterRedirect(); return; }
    if (resolvedRegisterUrl) { window.location.assign(resolvedRegisterUrl); return; }
    setRegSubmitted(false);
    setRegOpen(true);
  };

  const handlePreset = (preset: CamPresetKey) => {
    sfx.click();
    if (walkMode) setWalkMode(false);
    setTourActive(false);
    setActiveLandmark(null);
    setActivePreset(preset);
    actionsRef.current?.applyPreset(preset);
  };

  const handleResetAll = () => {
    sfx.click();
    if (walkMode) setWalkMode(false);
    setTourActive(false);
    setTourProgress(0);
    setActiveLandmark(null);
    setSettingsOpen(false);
    setTimeMode("day");
    setWeatherMode("clear");
    setAutoOrbit(true);
    setActivePreset("overview");
    actionsRef.current?.clearCustomBlocks();
    actionsRef.current?.applyPreset("overview");
  };

  const handleToggleWalk = () => {
    sfx.click();
    setActiveLandmark(null);
    setTourActive(false);
    const next = !walkMode;
    if (next) actionsRef.current?.resetPlayerForWalk();
    else actionsRef.current?.exitWalkSmooth();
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
    try { window.localStorage.setItem("hacktonix_builder_pass", `${payload.name} • ${payload.track}`); } catch { /* ignore */ }
    setRegSubmitted(true);
    sfx.achievement();
    actionsRef.current?.launchFireworks(7);
  };

  const handleStartTour = () => {
    sfx.click();
    if (walkMode) setWalkMode(false);
    setActiveLandmark(null);
    setAutoOrbit(false);
    setTourActive(true);
    setTourProgress(0);
    actionsRef.current?.startTour();
  };

  const handleStopTour = () => {
    sfx.click();
    setTourActive(false);
    setTourProgress(0);
    actionsRef.current?.stopTour();
  };

  const currentLandmark = activeLandmark ? LANDMARKS.find((l) => l.id === activeLandmark) || null : null;
  const nearLandmarkDef = nearLandmark ? LANDMARKS.find((l) => l.id === nearLandmark) || null : null;
  const stepLandmark = (dir: -1 | 1) => {
    if (!currentLandmark) return;
    const idx = LANDMARKS.findIndex((l) => l.id === currentLandmark.id);
    openLandmark(LANDMARKS[(idx + dir + LANDMARKS.length) % LANDMARKS.length]);
  };

  return (
    <div className={`mc-island-root ${siteMode === "hero" ? "mode-hero" : "mode-world"}`}>
      <style>{MC_ISLAND_CSS}</style>
      <canvas ref={canvasRef} id="gl" />

      <HeroOverlay
        badge={badge}
        title={title}
        subtitle={subtitle}
        countdown={countdown}
        prizeText={prizeText}
        onOpenRegister={() => { setRegSubmitted(false); setRegOpen(true); }}
        onEnterWorld={handleEnterWorld}
        onQuickJumpLandmark={handleQuickJumpLandmark}
      />

      <RegistrationModal
        open={regOpen}
        onClose={() => setRegOpen(false)}
        title={title}
        regSubmitted={regSubmitted}
        regName={regName}
        setRegName={setRegName}
        regEmail={regEmail}
        setRegEmail={setRegEmail}
        regTrack={regTrack}
        setRegTrack={setRegTrack}
        regTeam={regTeam}
        setRegTeam={setRegTeam}
        onSubmit={handleRegSubmit}
        onVisitWorldAfterReg={() => { setRegOpen(false); handleEnterWorld(); }}
      />

      {/* World HUD Top */}
      <div className="hud-top">
        <div ref={titleBadgeRef} className="mc-panel title-badge" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button type="button" className="mc-btn" onClick={handleBackHome}>
            &larr; {onBackToMainSite || resolvedReturnUrl || launch.hasExternalReferrer ? "Main Site" : "Home"}
          </button>
          <div>
            <h1>{title} ISLAND</h1>
            <p>Seed #1337 &bull; Voxel AO &bull; 💎 Relics: {relicCount}/{relicTotal}{customBlockCount > 0 ? ` • 🧱 ${customBlockCount}` : ""}</p>
            {savedPass && <div className="pass-chip">🎟️ {savedPass}</div>}
          </div>
        </div>

        <div ref={controlsRef} className="mc-panel controls-cluster">
          <button
            type="button"
            className="mc-btn cta-bar"
            onClick={handleRegisterCta}
          >
            Register
          </button>
          <button type="button" className={`mc-btn ${walkMode ? "active" : ""}`} onClick={handleToggleWalk}>
            {walkMode ? "Exit Walk" : "Walk (F)"}
          </button>
          <button type="button" className={`mc-btn ${settingsOpen ? "active" : ""}`} onClick={() => { sfx.click(); setSettingsOpen((v) => !v); }}>
            &#9881; Settings
          </button>
        </div>
      </div>

      {siteMode === "world" && walkMode && <WalkCompass compassRefs={compassRefs} />}

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        timeMode={timeMode}
        onTimeMode={setTimeMode}
        weatherMode={weatherMode}
        onWeatherMode={setWeatherMode}
        autoOrbit={autoOrbit}
        onToggleAutoOrbit={() => setAutoOrbit((v) => !v)}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
        musicOn={musicOn}
        onToggleMusic={() => setMusicOn((v) => !v)}
        volume={volume}
        onVolume={setVolume}
        onLaunchFireworks={() => actionsRef.current?.launchFireworks(10)}
        gfxTier={gfxTier}
        gfxPref={gfxPref}
        onGfxPref={setGfxPref}
        lookSens={lookSens}
        onLookSens={setLookSens}
      />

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

      <LandmarkInfoModal
        currentLandmark={currentLandmark}
        onClose={() => setActiveLandmark(null)}
        onStep={stepLandmark}
        onRegisterNow={() => { setActiveLandmark(null); handleRegisterCta(); }}
      />

      {siteMode === "world" && tourActive && (
        <div className="tour-pill">
          <span>🎬 Scenic Tour</span>
          <div className="tour-progress-bar">
            <div className="tour-progress-fill" style={{ width: `${Math.round(tourProgress * 100)}%` }} />
          </div>
          <button type="button" className="mc-btn" style={{ padding: "4px 10px", fontSize: 12 }} onClick={handleStopTour}>
            Stop Tour
          </button>
        </div>
      )}

      {/* World HUD Bottom (Center Viewport Clean Over Prizes Pavilion!) */}
      <div className="hud-bottom">
        <div className="hotbar">
          <button
            type="button"
            className={`mc-btn ${activePreset === "overview" && !activeLandmark && !tourActive && !walkMode ? "active" : ""}`}
            onClick={() => handlePreset("overview")}
          >
            Island View
          </button>
          <button
            type="button"
            className={`mc-btn ${tourActive ? "active" : ""}`}
            onClick={tourActive ? handleStopTour : handleStartTour}
            title={tourActive ? "Stop scenic flyover" : "Guided scenic flyover across the island"}
          >
            🎬 {tourActive ? "Stop Tour" : "Tour"}
          </button>
          {walkMode && (
            <button
              type="button"
              className="mc-btn cta-bar"
              onClick={() => actionsRef.current?.placeGlowBlock()}
              title="Drop a glowing monument block ahead of you (Key: B)"
            >
              + Glow Block (B)
            </button>
          )}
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
          <button
            type="button"
            className="mc-btn"
            onClick={handleResetAll}
            title="Reset camera, Day, Clear weather, Auto-Orbit, and placed blocks"
          >
            Reset
          </button>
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
        <div className="proximity-toast" style={{ bottom: 150, borderColor: "#7ee372" }}>
          <span>🏆</span>
          <span><b>Realm Explorer Unlocked!</b> All {relicTotal} Emerald Relics found!</span>
        </div>
      )}

      {siteMode === "world" && walkMode && nearLandmarkDef && !currentLandmark && (
        <button type="button" className="proximity-toast" onClick={() => openLandmark(nearLandmarkDef)}>
          <span>{nearLandmarkDef.icon}</span>
          <span>Press <span className="keycap">E</span> to inspect <b>{nearLandmarkDef.label}</b></span>
        </button>
      )}

      {siteMode === "world" && walkMode && isTouchDevice && (
        <div className="touch-dpad">
          <div className="dpad-grid">
            <div />
            <button type="button" className="dpad-btn" onTouchStart={() => actionsRef.current?.setVirtualKey("KeyW", true)} onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyW", false)} onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyW", false)}>&uarr;</button>
            <div />
            <button type="button" className="dpad-btn" onTouchStart={() => actionsRef.current?.setVirtualKey("KeyA", true)} onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyA", false)} onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyA", false)}>&larr;</button>
            <button type="button" className="dpad-btn" onTouchStart={() => actionsRef.current?.setVirtualKey("KeyS", true)} onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyS", false)} onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyS", false)}>&darr;</button>
            <button type="button" className="dpad-btn" onTouchStart={() => actionsRef.current?.setVirtualKey("KeyD", true)} onTouchEnd={() => actionsRef.current?.setVirtualKey("KeyD", false)} onTouchCancel={() => actionsRef.current?.setVirtualKey("KeyD", false)}>&rarr;</button>
          </div>
          <button type="button" className="dpad-btn jump-btn" onTouchStart={() => actionsRef.current?.setVirtualKey("Space", true)} onTouchEnd={() => actionsRef.current?.setVirtualKey("Space", false)} onTouchCancel={() => actionsRef.current?.setVirtualKey("Space", false)}>JUMP</button>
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

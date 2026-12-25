"use client";

import { sfx } from "../audio";
import type { TimeMode, WeatherMode } from "../types";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  timeMode: TimeMode;
  onTimeMode: (m: TimeMode) => void;
  weatherMode: WeatherMode;
  onWeatherMode: (w: WeatherMode) => void;
  autoOrbit: boolean;
  onToggleAutoOrbit: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  musicOn: boolean;
  onToggleMusic: () => void;
  volume: number;
  onVolume: (v: number) => void;
  onLaunchFireworks: () => void;
  isOverview: boolean;
  onIslandView: () => void;
  tourActive: boolean;
  onToggleTour: () => void;
  gfxTier: "enhanced" | "balanced";
  gfxPref: "auto" | "high" | "fast";
  onGfxPref: (p: "auto" | "high" | "fast") => void;
  lookSens: number;
  onLookSens: (v: number) => void;
}

const WEATHER_LABELS: { id: WeatherMode; label: string }[] = [
  { id: "clear", label: "Clear" },
  { id: "rain", label: "Rain" },
];

export function SettingsDrawer({
  open,
  onClose,
  timeMode,
  onTimeMode,
  weatherMode,
  onWeatherMode,
  autoOrbit,
  onToggleAutoOrbit,
  soundOn,
  onToggleSound,
  musicOn,
  onToggleMusic,
  volume,
  onVolume,
  onLaunchFireworks,
  isOverview,
  onIslandView,
  tourActive,
  onToggleTour,
  gfxTier,
  gfxPref,
  onGfxPref,
  lookSens,
  onLookSens,
}: SettingsDrawerProps) {
  return (
    <aside className={`settings-drawer ${open ? "open" : ""}`}>
      <div className="settings-head">
        <span>WORLD SETTINGS</span>
        <button type="button" className="mc-btn" onClick={() => { sfx.click(); onClose(); }}>&times;</button>
      </div>

      <div className="settings-group">
        <div className="settings-label">Time of Day</div>
        <div className="settings-grid-2">
          {(["day", "sunset", "night", "cycle"] as TimeMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`mc-btn ${timeMode === mode ? "active" : ""}`}
              onClick={() => { sfx.click(); onTimeMode(mode); }}
            >
              {mode[0].toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-group">
        <div className="settings-label">Weather Atmosphere</div>
        <div className="settings-grid-2">
          {WEATHER_LABELS.map((w) => (
            <button
              key={w.id}
              type="button"
              className={`mc-btn ${weatherMode === w.id ? "active" : ""}`}
              onClick={() => { sfx.click(); onWeatherMode(w.id); }}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-group">
        <div className="settings-label">Environment &amp; Camera</div>
        <div className="settings-stack">
          <div className="settings-grid-2">
            <button
              type="button"
              className={`mc-btn ${isOverview ? "active" : ""}`}
              onClick={() => { sfx.click(); onIslandView(); }}
            >
              Island View
            </button>
            <button
              type="button"
              className={`mc-btn ${tourActive ? "active" : ""}`}
              onClick={() => {
                if (!tourActive) onClose();
                onToggleTour();
              }}
            >
              🎬 {tourActive ? "Stop Tour" : "Tour"}
            </button>
          </div>
          <button type="button" className={`mc-btn ${autoOrbit ? "active" : ""}`} onClick={() => { sfx.click(); onToggleAutoOrbit(); }}>
            Auto-Orbit: {autoOrbit ? "On" : "Off"}
          </button>
          <div className="settings-grid-2">
            <button type="button" className={`mc-btn ${soundOn ? "active" : ""}`} onClick={onToggleSound}>
              Sound: {soundOn ? "On" : "Off"}
            </button>
            <button type="button" className={`mc-btn ${musicOn ? "active" : ""}`} onClick={() => { sfx.click(); onToggleMusic(); }}>
              Music: {musicOn ? "On" : "Off"}
            </button>
          </div>
          <div style={{ paddingTop: 2 }}>
            <div className="settings-label" style={{ marginBottom: 2 }}>
              Master Volume ({Math.round(volume * 100)}%)
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => onVolume(Number(e.target.value))}
              className="settings-range"
            />
          </div>
          <button
            type="button"
            className="mc-btn"
            onClick={() => {
              sfx.click();
              onClose();
              onLaunchFireworks();
            }}
          >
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
                  style={{ fontSize: 11, padding: "5px 4px" }}
                  onClick={() => { sfx.click(); onGfxPref(m); }}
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
              onChange={(e) => onLookSens(Number(e.target.value))}
              className="settings-range"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

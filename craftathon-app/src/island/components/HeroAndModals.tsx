import React from "react";
import { sfx } from "../audio";
import type { LandmarkDef } from "../types";

interface HeroOverlayProps {
  badge: string;
  title: string;
  subtitle: string;
  countdown: { days: string; hours: string; mins: string; secs: string };
  prizeText: string;
  onOpenRegister: () => void;
  onEnterWorld: () => void;
}

export function HeroOverlay({
  badge,
  title,
  subtitle,
  countdown,
  prizeText,
  onOpenRegister,
  onEnterWorld,
}: HeroOverlayProps) {
  return (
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
            onClick={() => { sfx.click(); onOpenRegister(); }}
          >
            Register
          </button>
          <button type="button" className="mc-cta mc-cta-secondary" onClick={onEnterWorld}>
            Visit World
          </button>
        </div>

        <div className="hero-meta">{prizeText}</div>
      </div>
    </section>
  );
}

interface RegistrationModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  regSubmitted: boolean;
  regName: string;
  setRegName: (v: string) => void;
  regEmail: string;
  setRegEmail: (v: string) => void;
  regTrack: string;
  setRegTrack: (v: string) => void;
  regTeam: string;
  setRegTeam: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onVisitWorldAfterReg: () => void;
}

export function RegistrationModal({
  open,
  onClose,
  title,
  regSubmitted,
  regName,
  setRegName,
  regEmail,
  setRegEmail,
  regTrack,
  setRegTrack,
  regTeam,
  setRegTeam,
  onSubmit,
  onVisitWorldAfterReg,
}: RegistrationModalProps) {
  return (
    <div
      className={`modal-backdrop ${open ? "open" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <h2>PLAYER REGISTRATION</h2>
          <button type="button" className="mc-btn" onClick={onClose}>&times;</button>
        </div>
        {!regSubmitted ? (
          <form onSubmit={onSubmit}>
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
              onClick={onVisitWorldAfterReg}
            >
              Visit World
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface LandmarkInfoModalProps {
  currentLandmark: LandmarkDef | null;
  onClose: () => void;
  onStep: (dir: -1 | 1) => void;
  onRegisterNow: () => void;
}

export function LandmarkInfoModal({
  currentLandmark,
  onClose,
  onStep,
  onRegisterNow,
}: LandmarkInfoModalProps) {
  return (
    <div
      className={`modal-backdrop ${currentLandmark ? "open" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) { sfx.click(); onClose(); } }}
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
            <button type="button" className="mc-btn" onClick={() => { sfx.click(); onClose(); }}>&times;</button>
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
              <button type="button" className="mc-btn" onClick={() => onStep(-1)}>&larr; Prev</button>
              <button type="button" className="mc-btn" onClick={() => onStep(1)}>Next &rarr;</button>
            </div>
            <button
              type="button"
              className="mc-cta mc-cta-primary"
              style={{ padding: "8px 16px", fontSize: 12 }}
              onClick={() => { sfx.click(); onRegisterNow(); }}
            >
              Register Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

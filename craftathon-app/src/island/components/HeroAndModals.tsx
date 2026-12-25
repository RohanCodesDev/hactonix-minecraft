"use client";

import React from "react";
import { sfx } from "../audio";
import { LANDMARKS, type LandmarkDef } from "../types";

interface HeroOverlayProps {
  badge: string;
  title: string;
  subtitle: string;
  countdown: { days: string; hours: string; mins: string; secs: string };
  prizeText: string;
  onOpenRegister: () => void;
  onEnterWorld: () => void;
  onQuickJumpLandmark: (lm: LandmarkDef) => void;
}

export function HeroOverlay({
  badge,
  title,
  subtitle,
  countdown,
  prizeText,
  onOpenRegister,
  onEnterWorld,
  onQuickJumpLandmark,
}: HeroOverlayProps) {
  return (
    <section className="hero-overlay">
      <div className="hero-card">
        <div className="hero-pill">{badge}</div>
        <h1 className="hero-title">{title}</h1>
        <p className="hero-sub">{subtitle}</p>

        <div className="countdown-label">COMING SOON</div>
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
            Pre-Register
          </button>
          <button type="button" className="mc-cta mc-cta-secondary" onClick={onEnterWorld}>
            Visit World
          </button>
        </div>

        <div className="hero-meta">{prizeText}</div>

        <nav className="hero-quicklinks" aria-label="Quick event sections">
          {LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              type="button"
              className="hero-qlink"
              onClick={() => { sfx.click(); onQuickJumpLandmark(lm); }}
            >
              <span>{lm.icon}</span>
              <span>{lm.label}</span>
            </button>
          ))}
        </nav>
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
                <option value="AI & ML">01 • AI &amp; ML</option>
                <option value="Web3 & Blockchain">02 • Web3 &amp; Blockchain</option>
                <option value="Cybersecurity">03 • Cybersecurity</option>
                <option value="FinTech">04 • FinTech</option>
                <option value="HealthTech & EdTech">05 • HealthTech &amp; EdTech</option>
                <option value="Open Innovation">06 • Open Innovation</option>
              </select>
            </div>
            <div className="form-row">
              <label htmlFor="regTeam">Team Size (2–4 Builders)</label>
              <select id="regTeam" value={regTeam} onChange={(e) => setRegTeam(e.target.value)}>
                <option value="2 Builders">Duo (2 Builders)</option>
                <option value="3 Builders">Trio (3 Builders)</option>
                <option value="4 Builders">Full Squad (4 Builders)</option>
                <option value="Solo (Discord Match)">Solo (Find Squad on Discord)</option>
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
      className={`info-drawer-wrap ${currentLandmark ? "open" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) { sfx.click(); onClose(); } }}
    >
      {currentLandmark && (
        <aside className="info-drawer" aria-label={currentLandmark.title}>
          <div className="modal-head" style={{ marginBottom: 6 }}>
            <div>
              <div className="info-badge" style={{ color: currentLandmark.accent }}>
                {currentLandmark.badge}
              </div>
              <h2 className="info-heading">
                <span className="info-heading-icon">{currentLandmark.icon}</span>
                <span className="mc-gold-title">{currentLandmark.title}</span>
              </h2>
            </div>
            <button type="button" className="mc-btn" onClick={() => { sfx.click(); onClose(); }}>&times;</button>
          </div>
          <p className="info-sub">{currentLandmark.subtitle}</p>

          {currentLandmark.id === "prizes" && (
            <div className="prize-hero-banner">
              <div className="prize-hero-label">Total Prize Pool</div>
              <div className="prize-hero-amount">₹50,000</div>
            </div>
          )}

          {currentLandmark.id === "schedule" ? (
            <div className="timeline-list">
              {currentLandmark.items.map((item) => (
                <div key={item.heading} className="timeline-row">
                  <div className="timeline-dot" style={{ background: currentLandmark.accent }} />
                  <div className="timeline-body">
                    <h4>{item.heading}</h4>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="info-grid">
              {currentLandmark.items.map((item) => (
                <div key={item.heading} className="info-item">
                  <h4>{item.heading}</h4>
                  <p>{item.detail}</p>
                  {item.linkLabel && item.linkHref && (
                    <a
                      href={item.linkHref}
                      target={item.linkHref.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noreferrer"
                      className="info-link"
                    >
                      {item.linkLabel}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {currentLandmark.id === "sponsors" && (
            <div className="sponsor-cta-row">
              <div className="sponsor-logos">
                {["DEBASE", "OSEN", "DEVFORGE", "CLOUDIX", "BYTEWAVE", "CODEBASE"].map((sp) => (
                  <span key={sp} className="sponsor-chip">{sp}</span>
                ))}
              </div>
              <a
                href="mailto:phnx@teamfuture.in?subject=Sponsor%20Hacktonix%206.0"
                className="mc-btn amber-cta"
                style={{ textDecoration: "none", display: "inline-block" }}
              >
                Sponsor Us &rarr;
              </a>
            </div>
          )}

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
              Pre-Register
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

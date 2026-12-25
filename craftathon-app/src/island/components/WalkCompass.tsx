"use client";

import React from "react";
import { LANDMARKS } from "../types";

interface WalkCompassProps {
  compassRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function WalkCompass({ compassRefs }: WalkCompassProps) {
  return (
    <div className="walk-compass" aria-label="Explorer compass">
      {CARDINALS.map((c) => (
        <div
          key={c}
          ref={(el) => { compassRefs.current[c] = el; }}
          className={`compass-marker cardinal ${c === "N" ? "north" : ""}`}
        >
          {c}
        </div>
      ))}
      {LANDMARKS.map((lm) => (
        <div
          key={lm.id}
          ref={(el) => { compassRefs.current[lm.id] = el; }}
          className="compass-marker landmark"
          style={{ borderColor: lm.accent }}
          title={lm.label}
        >
          {lm.icon}
        </div>
      ))}
    </div>
  );
}

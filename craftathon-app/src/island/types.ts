export type SiteMode = "hero" | "world";
export type TimeMode = "day" | "sunset" | "night" | "cycle";
export type WeatherMode = "clear" | "rain";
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
  items: { heading: string; detail: string; linkLabel?: string; linkHref?: string }[];
}

export const LANDMARKS: LandmarkDef[] = [
  {
    id: "tracks",
    label: "Tracks",
    badge: "PORTAL ISLE • 06 TRACKS",
    icon: "🟣",
    accent: "#c06cff",
    preset: "portal",
    pos: [45.5, 16.5, 82.5],
    title: "Hacktonix 6.0 Tracks",
    subtitle: "Choose your domain. Craft something legendary across 6 battlegrounds.",
    items: [
      { heading: "01 • AI & ML", detail: "Build intelligent agents, neural models, and smart automation that turn raw data into action." },
      { heading: "02 • Web3 & Blockchain", detail: "Build decentralized apps, smart contracts, and secure protocols on open blockchain rails." },
      { heading: "03 • Cybersecurity", detail: "Defend digital systems, audit vulnerabilities, and craft privacy-first encryption tools." },
      { heading: "04 • FinTech", detail: "Reinvent payments, personal finance, and transparent digital banking for everyday users." },
      { heading: "05 • HealthTech & EdTech", detail: "Build accessible healthcare tools and interactive learning systems that empower people." },
      { heading: "06 • Open Innovation", detail: "Have a wild idea? Craft anything unconventional that breaks the mold and solves real problems." },
    ],
  },
  {
    id: "schedule",
    label: "Timeline",
    badge: "LIGHTHOUSE ISLE • TIMELINE",
    icon: "🗼",
    accent: "#ffd56b",
    preset: "tower",
    pos: [44.0, 31.0, 57.0],
    title: "24-Hour Sprint Timeline",
    subtitle: "Phoenix 2027 • FIEM Sonarpur, Kolkata (In-Person) • Full schedule coming soon.",
    items: [
      { heading: "Pre-Registration • LIVE", detail: "Assemble your 2–4 builder squad and lock in early-bird alerts on the main site." },
      { heading: "Opening Ceremony • Hour 0", detail: "Check-in at FIEM Kolkata, keynote briefing, and track reveal — exact date Coming Soon." },
      { heading: "24-Hour Build Sprint", detail: "Non-stop crafting with mentor checkpoints, campus meals, and midnight energy." },
      { heading: "Demo & Judging Finale", detail: "Live pitch demos before industry judges and Hacktonix 6.0 Trophy awards." },
    ],
  },
  {
    id: "prizes",
    label: "Prizes",
    badge: "CITADEL KEEP • REWARDS",
    icon: "🏆",
    accent: "#ffd56b",
    preset: "camp",
    pos: [80.0, 16.5, 82.5],
    title: "₹50,000 Total Prize Pool",
    subtitle: "Cash Prizes • Trophies • Swag Kits • Certificates — no cheats, no creative mode.",
    items: [
      { heading: "💰 Cash Prizes", detail: "Win top shares of the ₹50,000 prize pool across overall and track champions." },
      { heading: "🏆 Trophies & Medals", detail: "Custom Hacktonix 6.0 trophies crafted for the top winning teams at FIEM." },
      { heading: "🎒 Swag Kits", detail: "Limited-edition Hacktonix merch, stickers, and builder goodies for participants." },
      { heading: "📜 Official Certificates", detail: "Verified participation and merit certificates from Phoenix — FIEM Kolkata." },
    ],
  },
  {
    id: "rules",
    label: "FAQs & Rules",
    badge: "MEADOW ISLE • FAQS",
    icon: "🛠️",
    accent: "#6da630",
    preset: "farm",
    pos: [101.5, 16.5, 82.5],
    title: "Rules & Builder FAQs",
    subtitle: "Everything you need to know before you mine, craft, and ship at FIEM, Kolkata.",
    items: [
      {
        heading: "Teams of 2–4 Builders",
        detail: "Open to any college/university student across India. Solo hackers can squad up on Discord.",
        linkLabel: "Linktree / Phoenix →",
        linkHref: "https://linktr.ee/phoenix.fiem",
      },
      { heading: "Zero Entry Fee", detail: "Completely free for all shortlisted participants. Bring your college ID, laptop, and chargers." },
      { heading: "Fresh Code Only (24h)", detail: "All actual development must happen during the 24-hour sprint — no pre-built projects." },
      {
        heading: "Campus Wi-Fi & Meals",
        detail: "High-speed Wi-Fi, power outlets, meals, midnight snacks, and mentor help provided on campus.",
        linkLabel: "Phoenix Official Site →",
        linkHref: "https://phnx.in/",
      },
    ],
  },
  {
    id: "sponsors",
    label: "Sponsors",
    badge: "MANGROVE ISLE • PARTNERS",
    icon: "💎",
    accent: "#5ce1e6",
    preset: "cave",
    pos: [112.0, 15.5, 95.0],
    title: "Sponsors & Partners",
    subtitle: "Backed by partners powering the next generation of builders. This year: Onboarding Soon!",
    items: [
      { heading: "🌟 2027 Sponsors", detail: "Onboarding Soon — partner with Phoenix 2027 to empower top student builders." },
      { heading: "🏛️ Past Partners", detail: "Supported by DEBASE, OSEN, and DEVFORGE in previous editions." },
      { heading: "⚡ Ecosystem Alumni", detail: "Backed by CLOUDIX, BYTEWAVE, and CODEBASE across past Hacktonix sprints." },
      {
        heading: "Want to Sponsor Hacktonix 6.0?",
        detail: "Partner with FIEM, Kolkata and reach top student developers.",
        linkLabel: "phnx@teamfuture.in →",
        linkHref: "mailto:phnx@teamfuture.in?subject=Sponsor%20Hacktonix%206.0",
      },
    ],
  },
];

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
  initialSiteMode?: SiteMode;
  mainSiteUrl?: string;
  registerUrl?: string;
  onBackToMainSite?: () => void;
  onRegisterRedirect?: () => void;
  onRegister?: (data: RegistrationData) => void;
}

export interface EngineState {
  siteMode: SiteMode;
  timeMode: TimeMode;
  weatherMode: WeatherMode;
  autoOrbit: boolean;
  walkMode: boolean;
  gfxPref: "auto" | "high" | "fast";
  lookSens: number;
}

export interface EngineActions {
  enterWorld: () => void;
  returnToHero: () => void;
  applyPreset: (name: CamPresetKey) => void;
  resetPlayerForWalk: () => void;
  exitWalkSmooth: () => void;
  setVirtualKey: (code: string, pressed: boolean) => void;
  launchFireworks: (count?: number) => void;
  startTour: () => void;
  stopTour: () => void;
  placeGlowBlock: () => void;
  clearCustomBlocks: () => void;
}

export interface CustomBlock {
  x: number;
  y: number;
  z: number;
  kind: number;
}

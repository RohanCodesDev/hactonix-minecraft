export type SiteMode = "hero" | "world";
export type TimeMode = "day" | "sunset" | "night" | "cycle";
export type WeatherMode = "clear" | "rain" | "sakura" | "mist";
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

export const LANDMARKS: LandmarkDef[] = [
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
  setVirtualKey: (code: string, pressed: boolean) => void;
  launchFireworks: (count?: number) => void;
  startTour: () => void;
  placeGlowBlock: () => void;
}

export interface CustomBlock {
  x: number;
  y: number;
  z: number;
  kind: number;
}

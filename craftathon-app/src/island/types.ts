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
  items: { heading: string; detail: string; linkLabel?: string; linkHref?: string }[];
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
    subtitle: "Jan 24–26, 2027 (IST) • Opening ceremony through 36-hour code freeze & live finale.",
    items: [
      { heading: "Jan 24 • 09:00 AM IST", detail: "Portal Opens, Opening Keynote & Team Mixer." },
      { heading: "Jan 24 • 12:00 PM IST (0h)", detail: "Hacking Begins + 1-on-1 Mentor Office Hours." },
      { heading: "Jan 25 • 02:00 PM IST (26h)", detail: "Midpoint Checkpoint & Island Mini-Game Break." },
      { heading: "Jan 26 • 12:00 AM IST (36h)", detail: "36-Hour Code Freeze, followed by 09:00 AM IST Judging & Finale." },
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
      {
        heading: "Teams of 1–4 Builders",
        detail: "Solo hackers welcome — find teammates anytime in our builder community.",
        linkLabel: "Join Discord →",
        linkHref: "https://discord.com",
      },
      { heading: "Fresh Code Only", detail: "All project code must be written during the 36-hour window." },
      { heading: "Open Repo & 2m Demo", detail: "Submit a public GitHub/GitLab link plus a short demo video." },
      {
        heading: "Respect the Realm",
        detail: "Mentors are here to help you ship safely and fairly.",
        linkLabel: "Code of Conduct →",
        linkHref: "https://hackcodeofconduct.org",
      },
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
      { heading: "☁️ SkyCloud Labs", detail: "Cloud Compute Credits & GPU nodes for every registered team." },
      { heading: "⚡ VoxForge AI", detail: "Inference API keys & agentic SDK starter packs." },
      { heading: "🔧 CraftTools Dev", detail: "Hardware Lab Kits, .dev Domains & Design Tooling." },
      {
        heading: "Partner With Us",
        detail: "Sponsor a track, host a workshop, or mentor builders.",
        linkLabel: "hello@hacktonix.dev →",
        linkHref: "mailto:hello@hacktonix.dev?subject=Hacktonix%2027%20Sponsorship",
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

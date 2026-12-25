# Integrating the Hacktonix 6.0 3D Island into Next.js (App Router)

Zero extra npm dependencies are required (pure WebGL + Web Audio + React).

## 1. Copy the Self-Contained Island Files
Copy these into your target project's `src/` (or `components/`) folder:
- `src/MinecraftIsland.tsx`
- `src/island/` (entire folder)

## 2. Mount on a Dedicated Route (e.g. `src/app/world/page.tsx`)
```tsx
import MinecraftIsland from "@/components/MinecraftIsland";

export default function WorldPage() {
  return (
    <main className="h-dvh w-screen overflow-hidden bg-[#08090b]">
      <MinecraftIsland
        mainSiteUrl="/"
        registerUrl="/#register"
      />
    </main>
  );
}
```

## 3. Connect "Visit World" on Your Main Site
Link directly to `/world` (with optional deep-link parameters):
- `/world` — Opens Night-mode 3D Island overview
- `/world?landmark=tracks` — Opens focused on the Tracks Obsidian Portal
- `/world?walk=1` — Drops straight into First-Person Walk Mode
- `/world?time=sunset&weather=rain` — Overrides time/weather on entry

## Mobile Auto-Landscape
- On touch devices held in portrait (`pointer: coarse` & `orientation: portrait`), the island automatically rotates into full-screen landscape (`100dvh × 100dvw`) with remapped touch drag/look coordinates and attempts native `screen.orientation.lock("landscape")` on first tap.

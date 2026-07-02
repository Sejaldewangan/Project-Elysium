# PROJECT ELYSIUM

An interactive cinematic experience — a floating civilization suspended above the clouds. Closer to a sci-fi film title sequence or a AAA game menu than a website.

Built with Next.js App Router, React Three Fiber and hand-written GLSL. Every asset is procedural: no models, no textures, no audio files. The city is deterministic — the same seed raises the same skyline on every visit.

## The Journey

Scroll does not move a page; it flies a camera. Six districts, one continuous spline:

| District | Content |
| --- | --- |
| 01 · Arrival | The city revealed after a cinematic descent through the clouds |
| 02 · Technology | The four systems that keep Elysium breathing |
| 03 · Projects | Three holographic towers — hover lights them, click flies inside |
| 04 · Laboratory | Contained experiments, one of them unstable |
| 05 · Archive | The city's memory, and a hidden constellation |
| 06 · Contact | Open a channel to the surface |

## Running It

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## Controls

- **Scroll / trackpad** — travel between districts
- **Mouse** — parallax; the world leans with you
- **↑ ↓ ← → / PageUp / PageDown / Home / End** — keyboard travel
- **M** — sound on/off (the soundtrack is synthesized live by the Web Audio API)
- **Escape** — close panels / leave a tower
- **AI Orb** (bottom right) — holographic navigation menu

## Secrets

Five easter eggs are hidden in the city. Known rumors:

- An old cheat code from 1986 summons a companion
- The city answers to its own name
- The AI core keeps a private transmission
- Impatient taps on the orb reach orbit
- Five faint stars over the Archive remember a shape

## Architecture

```
src/
  app/                  Next.js App Router entry, fonts, global tokens
  components/
    canvas/             R3F engine: Scene, CameraRig, PostFX, AdaptiveQuality
    canvas/world/       Sky, Stars, Aurora, CloudSea, CityIslands, AITower,
                        EnergyRivers, SkyBridges, Drones, HoloBillboards,
                        ProjectTowers, ParticleField, Satellite, Meteors,
                        CompanionPet
    dom/                HUD, Loader, IntroSequence, DistrictOverlay,
                        ProjectDetail, districts/*, Toast, CreditsPanel,
                        ConstellationPuzzle
    ui/                 GlassPanel, MagneticButton, TiltCard, AIOrb
  scenes/               World composition
  shaders/              GLSL as tagged template modules (Turbopack-safe)
  animations/           GSAP timeline builders
  hooks/                Keyboard nav, audio sync, reduced motion, easter eggs
  providers/            Experience bootstrap, Lenis scroll
  stores/               zustand experience store
  lib/                  Audio engine, quality detection, scroll/intro signals
  constants/            Palette, districts, world layout, camera paths
  types/                Shared types
  utils/                Math (damp, seeded random)
```

### Engineering Notes

- **Quality tiers** — device heuristics pick `cinematic | balanced | performance`
  at boot (DPR, particle/cloud/drone budgets, bloom, shadows); drei's
  PerformanceMonitor downgrades one-way at runtime if FPS sags.
- **One draw call per system** — all ~93 buildings are a single InstancedMesh
  with per-instance window-grid shading; clouds and particles likewise.
- **60fps discipline** — per-frame values (scroll, intro progress, pointer)
  live in mutable singletons, never React state.
- **Accessibility** — `prefers-reduced-motion` skips the intro, stills the
  camera float and collapses UI motion to crossfades; full keyboard travel;
  ARIA landmarks on every interactive surface.

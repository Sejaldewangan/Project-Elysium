import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type { DistrictId, ExperiencePhase, QualityTier } from "@/types";

interface ExperienceState {
  phase: ExperiencePhase;
  quality: QualityTier;
  activeDistrict: DistrictId;
  focusedProject: string | null;
  /** Project card currently under the cursor — its tower lights up. */
  hoveredProject: string | null;
  muted: boolean;
  reducedMotion: boolean;
  menuOpen: boolean;
  /** 0..1 asset loading progress, mirrored from drei's useProgress. */
  loadProgress: number;

  /* ---- Easter eggs ---- */
  /** Konami code: a companion drone joins the camera. */
  companionActive: boolean;
  /** Rapid orb clicks: satellite beacon overdrive (epoch ms deadline). */
  satelliteBoostUntil: number;
  /** Clicking the AI core: secret hologram (epoch ms deadline). */
  coreHologramUntil: number;
  /** Typing "elysium": developer credits. */
  creditsOpen: boolean;
  /** Archive constellation puzzle solved. */
  constellationSolved: boolean;
  /** Transient HUD toast. */
  toast: string | null;

  setPhase: (phase: ExperiencePhase) => void;
  setQuality: (quality: QualityTier) => void;
  /** Step down one tier when runtime FPS can't hold. Never steps back up. */
  downgradeQuality: () => void;
  setActiveDistrict: (district: DistrictId) => void;
  setFocusedProject: (id: string | null) => void;
  setHoveredProject: (id: string | null) => void;
  toggleMuted: () => void;
  setReducedMotion: (reduced: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setLoadProgress: (progress: number) => void;

  activateCompanion: () => void;
  boostSatellite: () => void;
  revealCoreHologram: () => void;
  setCreditsOpen: (open: boolean) => void;
  solveConstellation: () => void;
  setToast: (toast: string | null) => void;
}

export const useExperienceStore = create<ExperienceState>()(
  subscribeWithSelector((set) => ({
    phase: "boot",
    quality: "cinematic",
    activeDistrict: "arrival",
    focusedProject: null,
    hoveredProject: null,
    muted: true,
    reducedMotion: false,
    menuOpen: false,
    loadProgress: 0,

    companionActive: false,
    satelliteBoostUntil: 0,
    coreHologramUntil: 0,
    creditsOpen: false,
    constellationSolved: false,
    toast: null,

    setPhase: (phase) => set({ phase }),
    setQuality: (quality) => set({ quality }),
    downgradeQuality: () =>
      set((s) => ({
        quality:
          s.quality === "cinematic"
            ? "balanced"
            : s.quality === "balanced"
              ? "performance"
              : "performance",
      })),
    setActiveDistrict: (activeDistrict) => set({ activeDistrict }),
    setFocusedProject: (focusedProject) => set({ focusedProject }),
    setHoveredProject: (hoveredProject) => set({ hoveredProject }),
    toggleMuted: () => set((s) => ({ muted: !s.muted })),
    setReducedMotion: (reducedMotion) => set({ reducedMotion }),
    setMenuOpen: (menuOpen) => set({ menuOpen }),
    setLoadProgress: (loadProgress) => set({ loadProgress }),

    activateCompanion: () =>
      set({ companionActive: true, toast: "COMPANION UNIT DEPLOYED" }),
    boostSatellite: () =>
      set({
        satelliteBoostUntil: Date.now() + 12_000,
        toast: "SATELLITE UPLINK AMPLIFIED",
      }),
    revealCoreHologram: () =>
      set({ coreHologramUntil: Date.now() + 8_000 }),
    setCreditsOpen: (creditsOpen) => set({ creditsOpen }),
    solveConstellation: () =>
      set({ constellationSolved: true, toast: "CONSTELLATION ORION-E CHARTED" }),
    setToast: (toast) => set({ toast }),
  })),
);

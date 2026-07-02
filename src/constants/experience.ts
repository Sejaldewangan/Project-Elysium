import type { District, ProjectEntry, QualityTier } from "@/types";

/** Districts — each one is a stop on the camera's journey through the city. */
export const DISTRICTS: District[] = [
  {
    id: "arrival",
    index: 0,
    name: "Arrival",
    designation: "DISTRICT 01",
    tagline: "A civilization above the clouds.",
  },
  {
    id: "technology",
    index: 1,
    name: "Technology",
    designation: "DISTRICT 02",
    tagline: "The systems that keep Elysium breathing.",
  },
  {
    id: "projects",
    index: 2,
    name: "Projects",
    designation: "DISTRICT 03",
    tagline: "Constructs raised from light and intent.",
  },
  {
    id: "laboratory",
    index: 3,
    name: "Laboratory",
    designation: "DISTRICT 04",
    tagline: "Where unstable ideas are contained.",
  },
  {
    id: "archive",
    index: 4,
    name: "Archive",
    designation: "DISTRICT 05",
    tagline: "Every signal the city has ever heard.",
  },
  {
    id: "contact",
    index: 5,
    name: "Contact",
    designation: "DISTRICT 06",
    tagline: "Open a channel to the surface.",
  },
];

/** Holographic tower projects — District 03 content. */
export const PROJECTS: ProjectEntry[] = [
  {
    id: "helios",
    title: "Helios Gate",
    category: "Energy Infrastructure",
    year: 2147,
    description:
      "An orbital solar intake ring that feeds the city's spine. Converts raw starlight into the cyan plasma that runs through every energy river below.",
    stack: ["Fusion Lattice", "Plasma Routing", "Orbital Mechanics"],
    tower: [-26, 4, -14],
    accent: "cyan",
  },
  {
    id: "mnemosyne",
    title: "Mnemosyne Vault",
    category: "Memory Architecture",
    year: 2151,
    description:
      "A crystalline archive that stores the memories of every citizen who chose to ascend. Holographic recall with zero decay across centuries.",
    stack: ["Crystal Storage", "Neural Indexing", "Holo Recall"],
    tower: [-18, 2, -30],
    accent: "neon",
  },
  {
    id: "zephyr",
    title: "Zephyr Network",
    category: "Atmospheric Control",
    year: 2149,
    description:
      "Ten thousand autonomous drones weaving wind corridors between the towers, steering storms away and carrying light where the sun cannot reach.",
    stack: ["Swarm Autonomy", "Weather Synthesis", "Flight Corridors"],
    tower: [-34, 7, -24],
    accent: "gold",
  },
];

/** Per-tier rendering budgets. Consumed by the engine in Phase 2/8. */
export const QUALITY_PRESETS: Record<
  QualityTier,
  {
    dprMax: number;
    particleCount: number;
    droneCount: number;
    cloudLayers: number;
    bloom: boolean;
    shadows: boolean;
  }
> = {
  cinematic: {
    dprMax: 2,
    particleCount: 6000,
    droneCount: 14,
    cloudLayers: 24,
    bloom: true,
    shadows: true,
  },
  balanced: {
    dprMax: 1.5,
    particleCount: 3000,
    droneCount: 8,
    cloudLayers: 14,
    bloom: true,
    shadows: false,
  },
  performance: {
    dprMax: 1,
    particleCount: 1200,
    droneCount: 4,
    cloudLayers: 8,
    bloom: false,
    shadows: false,
  },
};

/** Intro timing (seconds). Skip unlocks at INTRO_SKIP_AFTER. */
export const INTRO = {
  totalDuration: 22,
  skipAfter: 8,
} as const;

/** Virtual scroll length driving the camera path (in viewport heights). */
export const SCROLL_PAGES = DISTRICTS.length * 2;

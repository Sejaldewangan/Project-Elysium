/** Global lifecycle of the experience. */
export type ExperiencePhase =
  | "boot" // loader — AI core assembling
  | "intro" // cinematic fly-through, input locked
  | "explore" // user has control, scroll drives the camera
  | "focus"; // camera inside a project tower

/** Rendering quality tier, resolved once at startup and adaptable at runtime. */
export type QualityTier = "cinematic" | "balanced" | "performance";

export type DistrictId =
  | "arrival"
  | "technology"
  | "projects"
  | "laboratory"
  | "archive"
  | "contact";

export interface District {
  id: DistrictId;
  index: number;
  name: string;
  designation: string;
  tagline: string;
}

export interface ProjectEntry {
  id: string;
  title: string;
  category: string;
  year: number;
  description: string;
  stack: string[];
  /** Position of its holographic tower in world space. */
  tower: [number, number, number];
  accent: "cyan" | "neon" | "gold";
}

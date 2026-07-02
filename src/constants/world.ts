import type { DistrictId } from "@/types";

/**
 * Physical layout of Elysium. All world components and the camera path
 * read from here — change an island position once and everything follows.
 */

export interface IslandSpec {
  id: DistrictId | "core";
  position: [number, number, number];
  radius: number;
  buildingCount: number;
  /** Dominant emissive accent for this island's architecture. */
  accent: "cyan" | "neon" | "gold";
  seed: number;
}

export const ISLANDS: IslandSpec[] = [
  { id: "core", position: [0, 0, 0], radius: 14, buildingCount: 26, accent: "cyan", seed: 11 },
  { id: "technology", position: [30, -3, -12], radius: 10, buildingCount: 18, accent: "cyan", seed: 23 },
  { id: "projects", position: [-27, 2, -20], radius: 11, buildingCount: 14, accent: "neon", seed: 37 },
  { id: "laboratory", position: [16, -6, -42], radius: 9, buildingCount: 15, accent: "neon", seed: 47 },
  { id: "archive", position: [-10, 5, -56], radius: 8, buildingCount: 12, accent: "gold", seed: 59 },
  { id: "contact", position: [6, 12, -74], radius: 7, buildingCount: 8, accent: "gold", seed: 71 },
];

/** Sky bridge connections between islands (indices into ISLANDS). */
export const BRIDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
];

/** Energy rivers — flowing plasma streams beneath the city (y < islands). */
export const RIVER_PATHS: Array<Array<[number, number, number]>> = [
  [
    [-60, -16, 30],
    [-20, -18, 5],
    [10, -15, -20],
    [40, -19, -50],
  ],
  [
    [50, -14, 20],
    [15, -17, -5],
    [-15, -16, -35],
    [-45, -20, -65],
  ],
  [
    [-40, -22, -10],
    [0, -20, -30],
    [30, -24, -70],
  ],
];

/** Closed drone flight loops threading between the islands. */
export const DRONE_ROUTES: Array<Array<[number, number, number]>> = [
  [
    [0, 14, 8],
    [24, 10, -6],
    [34, 6, -24],
    [10, 12, -34],
    [-14, 16, -18],
    [-10, 18, 4],
  ],
  [
    [-30, 10, -10],
    [-16, 6, -36],
    [4, 10, -52],
    [-4, 18, -60],
    [-22, 14, -38],
    [-34, 8, -18],
  ],
  [
    [12, 2, -30],
    [22, -2, -46],
    [12, 6, -66],
    [-2, 10, -70],
    [-6, 4, -50],
    [2, 0, -34],
  ],
];

/** Holographic billboard placements: position, yaw (radians), size. */
export const BILLBOARDS: Array<{
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  accent: "cyan" | "neon" | "gold";
}> = [
  { position: [8.5, 9, 4], rotationY: -0.4, width: 4, height: 6, accent: "cyan" },
  { position: [-9, 12, -2], rotationY: 0.6, width: 5, height: 7, accent: "neon" },
  { position: [27, 6, -6], rotationY: -1.1, width: 4, height: 5, accent: "cyan" },
  { position: [-24, 10, -14], rotationY: 0.9, width: 4.5, height: 6.5, accent: "neon" },
  { position: [13, 0, -38], rotationY: -2.2, width: 3.5, height: 5, accent: "gold" },
  { position: [-7, 13, -52], rotationY: 2.6, width: 4, height: 5.5, accent: "gold" },
];

/** The central AI tower rises from the core island. */
export const AI_TOWER = {
  base: [0, 0, 0] as [number, number, number],
  height: 34,
  coreY: 24,
} as const;

export const CLOUD_LAYER = {
  /** The sea of clouds sits below the city. */
  seaY: -26,
  spread: 220,
} as const;

export const STARFIELD = {
  radius: 420,
  count: 2600,
} as const;

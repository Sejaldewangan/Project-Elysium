/**
 * The camera's journey — one keyframe per district.
 * CameraRig threads a CatmullRom spline through the positions and a second
 * spline through the look-targets, so both move cinematically.
 */
export interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PATH: CameraKeyframe[] = [
  // 01 Arrival — the city revealed, AI tower centered
  { position: [0, 10, 48], target: [0, 16, 0] },
  // 02 Technology — swoop toward the eastern island
  { position: [40, 7, 10], target: [30, 2, -12] },
  // 03 Projects — the holographic towers of the west
  { position: [-40, 11, -4], target: [-27, 7, -20] },
  // 04 Laboratory — dive low through the middle of the city
  { position: [28, 1, -26], target: [16, -3, -42] },
  // 05 Archive — drift high over the golden island
  { position: [-22, 13, -42], target: [-10, 9, -56] },
  // 06 Contact — ascend toward the highest platform
  { position: [8, 22, -54], target: [6, 15, -74] },
];

/**
 * Intro descent: born in the void far above, falls through the cloud
 * layer, and settles exactly on CAMERA_PATH[0] for a seamless handoff.
 */
export const INTRO_PATH: CameraKeyframe[] = [
  { position: [0, 110, 230], target: [0, 30, 0] },
  { position: [0, 62, 150], target: [0, 26, 0] },
  { position: [-8, 38, 105], target: [0, 22, 0] },
  { position: [6, 20, 72], target: [0, 18, 0] },
  { position: [0, 10, 48], target: [0, 16, 0] },
];

/** Where the camera parks when it flies inside a project tower. */
export const FOCUS_OFFSET = {
  distance: 7,
  height: 4,
} as const;

export const CAMERA = {
  fov: 42,
  /** Mouse parallax amplitude (world units for position, target). */
  parallaxPosition: 1.4,
  parallaxTarget: 4.0,
  /** Perpetual micro-float amplitude. */
  floatAmplitude: 0.35,
  /** Damping lambdas — higher is snappier. */
  positionLambda: 2.2,
  targetLambda: 2.8,
  parallaxLambda: 1.6,
} as const;

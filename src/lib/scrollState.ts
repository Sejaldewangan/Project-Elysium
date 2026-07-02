/**
 * High-frequency scroll signal, shared between the Lenis DOM loop and the
 * R3F frame loop. A mutable singleton — deliberately NOT React state:
 * these values change every frame and must never trigger re-renders.
 */
export const scrollState = {
  /** 0..1 through the whole journey. */
  progress: 0,
  /** Lenis velocity, for motion-blur-ish effects and audio. */
  velocity: 0,
};

/**
 * Programmatic navigation — assigned by ScrollProvider once Lenis exists.
 * UI (the AI orb menu) calls scrollToProgress(0..1) to fly to a district.
 */
export const scrollControls: {
  scrollToProgress: (progress: number) => void;
} = {
  scrollToProgress: () => {},
};

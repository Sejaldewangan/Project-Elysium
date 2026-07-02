/**
 * Intro flight signal — mutated by the GSAP intro timeline, read by
 * CameraRig every frame. Mutable singleton for the same reason as
 * scrollState: 60fps values must not touch React.
 */
export const introState = {
  /** 0..1 along the intro descent path. */
  progress: 0,
};

import gsap from "gsap";
import { introState } from "@/lib/introState";
import { INTRO } from "@/constants/experience";

export interface IntroTimelineCallbacks {
  /** Fired when the title should materialize. */
  onTitleIn: () => void;
  /** Fired when the title should dissolve into particles. */
  onTitleOut: () => void;
  onComplete: () => void;
}

/**
 * The descent. One tween drives introState.progress; CameraRig samples
 * the intro spline from it every frame. Title cues fire at fixed beats.
 */
export function buildIntroTimeline({
  onTitleIn,
  onTitleOut,
  onComplete,
}: IntroTimelineCallbacks): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete });

  tl.fromTo(
    introState,
    { progress: 0 },
    {
      progress: 1,
      duration: INTRO.totalDuration,
      ease: "power2.inOut",
    },
    0,
  );

  tl.call(onTitleIn, undefined, INTRO.totalDuration * 0.42);
  tl.call(onTitleOut, undefined, INTRO.totalDuration * 0.8);

  return tl;
}

/** Smoothly fast-forward a running intro to its end. */
export function skipIntro(tl: gsap.core.Timeline): void {
  gsap.to(tl, {
    progress: 1,
    duration: 1.1,
    ease: "power2.inOut",
    overwrite: true,
  });
}

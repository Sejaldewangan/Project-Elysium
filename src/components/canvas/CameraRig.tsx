"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Vector3 } from "three";
import {
  CAMERA,
  CAMERA_PATH,
  FOCUS_OFFSET,
  INTRO_PATH,
  type CameraKeyframe,
} from "@/constants/camera";
import { DISTRICTS, PROJECTS } from "@/constants/experience";
import { scrollState } from "@/lib/scrollState";
import { introState } from "@/lib/introState";
import { useExperienceStore } from "@/stores/useExperienceStore";
import { clamp, damp } from "@/utils/math";

function buildCurves(path: CameraKeyframe[]) {
  return {
    position: new CatmullRomCurve3(
      path.map((k) => new Vector3(...k.position)),
      false,
      "catmullrom",
      0.35,
    ),
    target: new CatmullRomCurve3(
      path.map((k) => new Vector3(...k.target)),
      false,
      "catmullrom",
      0.35,
    ),
  };
}

/**
 * The custom camera rig — sole owner of the camera in every phase.
 *
 *  boot     parked at the top of the intro descent
 *  intro    flies the intro spline, driven by the GSAP timeline
 *  explore  scroll drives the district spline + parallax + micro-float
 *  focus    converges on the selected project tower
 *
 * All phases write into the same damped position/target, so handoffs
 * never pop — the camera simply changes what it is chasing.
 */
export default function CameraRig() {
  const journey = useMemo(() => buildCurves(CAMERA_PATH), []);
  const descent = useMemo(() => buildCurves(INTRO_PATH), []);

  const rig = useRef({
    position: new Vector3(...INTRO_PATH[0].position),
    target: new Vector3(...INTRO_PATH[0].target),
    parallax: { x: 0, y: 0 },
    scratch: {
      desiredPosition: new Vector3(),
      desiredTarget: new Vector3(),
      lookAt: new Vector3(),
      focusDir: new Vector3(),
    },
  });

  useFrame(({ camera, clock, pointer }, delta) => {
    const { phase, reducedMotion, focusedProject } =
      useExperienceStore.getState();

    const t = clock.elapsedTime;
    const r = rig.current;
    const s = r.scratch;

    let positionLambda: number = CAMERA.positionLambda;
    let targetLambda: number = CAMERA.targetLambda;

    if (phase === "boot") {
      s.desiredPosition.set(...INTRO_PATH[0].position);
      s.desiredTarget.set(...INTRO_PATH[0].target);
      // Snap while hidden behind the loader
      positionLambda = 20;
      targetLambda = 20;
    } else if (phase === "intro") {
      const p = clamp(introState.progress, 0, 1);
      descent.position.getPointAt(p, s.desiredPosition);
      descent.target.getPointAt(p, s.desiredTarget);
      positionLambda = 4.5;
      targetLambda = 4.5;
    } else if (phase === "focus" && focusedProject) {
      const project = PROJECTS.find((p) => p.id === focusedProject);
      if (project) {
        const [tx, ty, tz] = project.tower;
        // Approach from wherever the camera currently is, horizontally
        s.focusDir.set(r.position.x - tx, 0, r.position.z - tz);
        if (s.focusDir.lengthSq() < 0.001) s.focusDir.set(0, 0, 1);
        s.focusDir.normalize();
        s.desiredPosition
          .set(tx, ty + FOCUS_OFFSET.height, tz)
          .addScaledVector(s.focusDir, FOCUS_OFFSET.distance);
        s.desiredTarget.set(tx, ty + FOCUS_OFFSET.height * 0.8, tz);
        positionLambda = 1.7; // slow, cinematic approach
        targetLambda = 2.2;
      }
    } else {
      // explore
      const progress = clamp(scrollState.progress, 0, 1);
      journey.position.getPointAt(progress, s.desiredPosition);
      journey.target.getPointAt(progress, s.desiredTarget);

      // Announce the active district
      const index = Math.min(
        DISTRICTS.length - 1,
        Math.round(progress * (DISTRICTS.length - 1)),
      );
      const district = DISTRICTS[index];
      const store = useExperienceStore.getState();
      if (store.activeDistrict !== district.id) {
        store.setActiveDistrict(district.id);
      }
    }

    // Perpetual micro-float — two incommensurate sines never repeat
    if (!reducedMotion && phase !== "boot") {
      const amp =
        CAMERA.floatAmplitude * (phase === "focus" ? 0.4 : 1);
      s.desiredPosition.x += Math.sin(t * 0.31) * amp;
      s.desiredPosition.y += Math.sin(t * 0.47 + 1.3) * amp * 0.8;
      s.desiredPosition.z += Math.cos(t * 0.23 + 2.1) * amp * 0.5;
    }

    // Cursor parallax (explore + focus only)
    const parallaxOn =
      !reducedMotion && (phase === "explore" || phase === "focus");
    const px = parallaxOn ? pointer.x : 0;
    const py = parallaxOn ? pointer.y : 0;
    r.parallax.x = damp(r.parallax.x, px, CAMERA.parallaxLambda, delta);
    r.parallax.y = damp(r.parallax.y, py, CAMERA.parallaxLambda, delta);

    s.desiredPosition.x += r.parallax.x * CAMERA.parallaxPosition;
    s.desiredPosition.y += r.parallax.y * CAMERA.parallaxPosition * 0.6;
    s.desiredTarget.x += r.parallax.x * CAMERA.parallaxTarget;
    s.desiredTarget.y += r.parallax.y * CAMERA.parallaxTarget * 0.5;

    // Physics-feel easing toward desires
    const posK = 1 - Math.exp(-positionLambda * delta);
    const tgtK = 1 - Math.exp(-targetLambda * delta);
    r.position.lerp(s.desiredPosition, posK);
    r.target.lerp(s.desiredTarget, tgtK);

    camera.position.copy(r.position);
    s.lookAt.copy(r.target);
    camera.lookAt(s.lookAt);
  });

  return null;
}

"use client";

import World from "@/scenes/World";
import CameraRig from "@/components/canvas/CameraRig";
import { PALETTE } from "@/constants/palette";

/**
 * Scene composition root. Owns the global lighting rig and atmosphere;
 * the world lives here, the camera rig joins in Phase 4.
 */
export default function Experience() {
  return (
    <>
      <Atmosphere />
      <LightingRig />
      <CameraRig />
      <World />
    </>
  );
}

function Atmosphere() {
  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.midnight, 0.0085]} />
    </>
  );
}

function LightingRig() {
  return (
    <>
      {/* Cool ambient base — the void is never fully dark */}
      <ambientLight intensity={0.18} color={PALETTE.deep} />
      {/* Moon key light, high and behind the city */}
      <directionalLight
        position={[40, 60, -50]}
        intensity={1.4}
        color="#b8ccff"
      />
      {/* Cyan bounce from the energy rivers below */}
      <hemisphereLight
        args={[PALETTE.deep, PALETTE.cyanDim, 0.5]}
        position={[0, 40, 0]}
      />
    </>
  );
}

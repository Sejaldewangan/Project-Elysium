"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial } from "three";
import { auroraFragmentShader, auroraVertexShader } from "@/shaders/aurora";
import { PALETTE } from "@/constants/palette";

/** Two overlapping curtains far behind the city. */
const CURTAINS = [
  {
    position: [-60, 55, -220] as [number, number, number],
    rotationY: 0.25,
    width: 300,
    height: 90,
    intensity: 0.5,
  },
  {
    position: [80, 70, -260] as [number, number, number],
    rotationY: -0.35,
    width: 260,
    height: 110,
    intensity: 0.35,
  },
];

export default function Aurora() {
  return (
    <>
      {CURTAINS.map((curtain, i) => (
        <AuroraCurtain key={i} {...curtain} phase={i * 40} />
      ))}
    </>
  );
}

function AuroraCurtain({
  position,
  rotationY,
  width,
  height,
  intensity,
  phase,
}: (typeof CURTAINS)[number] & { phase: number }) {
  const material = useRef<ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: phase },
      uColorA: { value: new Color("#3ef2c3") },
      uColorB: { value: new Color(PALETTE.neon) },
      uIntensity: { value: intensity },
    }),
    [intensity, phase],
  );

  useFrame(({ clock }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime + phase;
  });

  return (
    <mesh position={position} rotation-y={rotationY} renderOrder={-7} frustumCulled={false}>
      <planeGeometry args={[width, height, 48, 24]} />
      <shaderMaterial
        ref={material}
        vertexShader={auroraVertexShader}
        fragmentShader={auroraFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

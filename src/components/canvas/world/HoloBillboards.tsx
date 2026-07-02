"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial } from "three";
import { hologramFragmentShader, hologramVertexShader } from "@/shaders/hologram";
import { BILLBOARDS } from "@/constants/world";
import { PALETTE } from "@/constants/palette";

const ACCENT = {
  cyan: PALETTE.cyan,
  neon: PALETTE.neon,
  gold: PALETTE.gold,
};

/** Holographic advertising panels projected off the towers. */
export default function HoloBillboards() {
  return (
    <>
      {BILLBOARDS.map((board, i) => (
        <Billboard key={i} {...board} phase={i * 11.7} />
      ))}
    </>
  );
}

function Billboard({
  position,
  rotationY,
  width,
  height,
  accent,
  phase,
}: (typeof BILLBOARDS)[number] & { phase: number }) {
  const material = useRef<ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: phase },
      uColor: { value: new Color(ACCENT[accent]) },
      uIntensity: { value: 1.0 },
    }),
    [accent, phase],
  );

  useFrame(({ clock }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime + phase;
  });

  return (
    <mesh position={position} rotation-y={rotationY} renderOrder={3}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial
        ref={material}
        vertexShader={hologramVertexShader}
        fragmentShader={hologramFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

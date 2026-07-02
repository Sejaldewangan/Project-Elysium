"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BackSide, Color, ShaderMaterial } from "three";
import { skyFragmentShader, skyVertexShader } from "@/shaders/sky";
import { PALETTE } from "@/constants/palette";

/** Full day/night hue drift takes 8 minutes — slow enough to feel like weather. */
const DAY_CYCLE_SECONDS = 480;

export default function Sky() {
  const material = useRef<ShaderMaterial>(null);
  const storm = useRef({ nextAt: 30, value: 0 });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCycle: { value: 0.1 },
      uZenithColor: { value: new Color(PALETTE.void) },
      uHorizonColor: {
        value: new Color(PALETTE.midnight).lerp(new Color(PALETTE.deep), 0.6),
      },
      uGlowColor: { value: new Color(PALETTE.cyan).multiplyScalar(0.9) },
      uNebulaColor: { value: new Color(PALETTE.neon) },
      uStormFlash: { value: 0 },
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    if (!material.current) return;
    const t = clock.elapsedTime;
    const u = material.current.uniforms;
    u.uTime.value = t;
    u.uCycle.value = (t % DAY_CYCLE_SECONDS) / DAY_CYCLE_SECONDS;

    // Distant lightning: exponential decay, occasional double-strike
    const s = storm.current;
    s.value *= Math.exp(-4.5 * delta);
    if (t > s.nextAt) {
      s.value = 0.5 + Math.random() * 0.5;
      s.nextAt =
        Math.random() < 0.4
          ? t + 0.12 + Math.random() * 0.25 // second strike of the same storm
          : t + 35 + Math.random() * 55;
    }
    u.uStormFlash.value = s.value;
  });

  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[500, 48, 24]} />
      <shaderMaterial
        ref={material}
        vertexShader={skyVertexShader}
        fragmentShader={skyFragmentShader}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

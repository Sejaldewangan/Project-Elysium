"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, ShaderMaterial } from "three";
import { starFragmentShader, starVertexShader } from "@/shaders/stars";
import { STARFIELD } from "@/constants/world";
import { seededRandom } from "@/utils/math";

export default function Stars() {
  const material = useRef<ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = seededRandom(404);
    const count = STARFIELD.count;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const tints = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Shell distribution, biased above the horizon
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(1 - rand() * 1.25); // more stars overhead
      const r = STARFIELD.radius * (0.9 + rand() * 0.1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      seeds[i] = rand();
      const tintRoll = rand();
      tints[i] = tintRoll > 0.92 ? 2 : tintRoll > 0.78 ? 1 : 0;
    }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new Float32BufferAttribute(seeds, 1));
    geo.setAttribute("aTint", new Float32BufferAttribute(tints, 1));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame(({ clock }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime;
    material.current.uniforms.uPixelRatio.value = dpr;
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-9}>
      <shaderMaterial
        ref={material}
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

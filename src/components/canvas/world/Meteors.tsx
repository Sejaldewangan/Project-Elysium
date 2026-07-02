"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, ShaderMaterial } from "three";
import { meteorFragmentShader, meteorVertexShader } from "@/shaders/stars";
import { seededRandom } from "@/utils/math";

const METEOR_COUNT = 7;

/** Long-period shooting stars, each on its own re-fire timer. */
export default function Meteors() {
  const material = useRef<ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = seededRandom(77);
    const positions = new Float32Array(METEOR_COUNT * 3);
    const seeds = new Float32Array(METEOR_COUNT);
    const directions = new Float32Array(METEOR_COUNT * 3);

    for (let i = 0; i < METEOR_COUNT; i++) {
      positions[i * 3] = (rand() - 0.5) * 500;
      positions[i * 3 + 1] = 160 + rand() * 120;
      positions[i * 3 + 2] = -240 - rand() * 120;
      seeds[i] = rand();
      // Diagonal descent
      directions[i * 3] = (rand() - 0.5) * 1.6;
      directions[i * 3 + 1] = -(0.5 + rand() * 0.4);
      directions[i * 3 + 2] = (rand() - 0.5) * 0.4;
    }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new Float32BufferAttribute(seeds, 1));
    geo.setAttribute("aDirection", new Float32BufferAttribute(directions, 3));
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
    <points geometry={geometry} frustumCulled={false} renderOrder={-8}>
      <shaderMaterial
        ref={material}
        vertexShader={meteorVertexShader}
        fragmentShader={meteorFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  ShaderMaterial,
  Vector3,
} from "three";
import { particleFragmentShader, particleVertexShader } from "@/shaders/particles";
import { QUALITY_PRESETS } from "@/constants/experience";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";
import { seededRandom } from "@/utils/math";

/**
 * The ambient particle field: dust, fireflies and sparkles in a single
 * draw call. Wind pushes them through the city; the cursor parts them.
 */
export default function ParticleField() {
  const material = useRef<ShaderMaterial>(null);
  const quality = useExperienceStore((s) => s.quality);
  const count = QUALITY_PRESETS[quality].particleCount;

  const geometry = useMemo(() => {
    const rand = seededRandom(9001);
    const positions = new Float32Array(count * 3);
    const types = new Float32Array(count);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 220;
      positions[i * 3 + 1] = -22 + rand() * 60;
      positions[i * 3 + 2] = 50 - rand() * 150;

      const roll = rand();
      types[i] = roll > 0.9 ? 2 : roll > 0.72 ? 1 : 0;
      seeds[i] = rand();
    }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setAttribute("aType", new Float32BufferAttribute(types, 1));
    geo.setAttribute("aSeed", new Float32BufferAttribute(seeds, 1));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new Vector3(0, 0, 0) },
      uWind: { value: 1.4 },
      uPixelRatio: { value: 1 },
      uDustColor: { value: new Color(PALETTE.frostDim) },
      uFireflyColor: { value: new Color(PALETTE.cyan) },
      uSparkleColor: { value: new Color(PALETTE.gold) },
    }),
    [],
  );

  const pointerWorld = useRef(new Vector3());
  const projected = useRef(new Vector3());

  useFrame(({ clock, camera, pointer, viewport }, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uPixelRatio.value = viewport.dpr;

    // Project the cursor ~28 units into the scene along the view ray
    projected.current.set(pointer.x, pointer.y, 0.5).unproject(camera);
    projected.current.sub(camera.position).normalize().multiplyScalar(28);
    projected.current.add(camera.position);

    // Smooth pursuit — the field reacts with liquid lag, not snapping
    pointerWorld.current.lerp(projected.current, 1 - Math.exp(-6 * delta));
    (u.uPointer.value as Vector3).copy(pointerWorld.current);
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={4}>
      <shaderMaterial
        ref={material}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

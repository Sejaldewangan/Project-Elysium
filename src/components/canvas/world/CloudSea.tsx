"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Color,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  ShaderMaterial,
} from "three";
import { cloudFragmentShader, cloudVertexShader } from "@/shaders/clouds";
import { CLOUD_LAYER } from "@/constants/world";
import { QUALITY_PRESETS } from "@/constants/experience";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";
import { seededRandom } from "@/utils/math";

/**
 * The sea of clouds beneath the city plus a few high stragglers.
 * One instanced draw call; billboarding and wind drift happen in the vertex shader.
 */
export default function CloudSea() {
  const quality = useExperienceStore((s) => s.quality);
  const count = QUALITY_PRESETS[quality].cloudLayers * 9;

  const { mesh, material } = useMemo(() => {
    const rand = seededRandom(1337);
    const geometry = new PlaneGeometry(1, 1);

    const scales = new Float32Array(count);
    const seeds = new Float32Array(count);
    const drifts = new Float32Array(count);

    const material = new ShaderMaterial({
      vertexShader: cloudVertexShader,
      fragmentShader: cloudFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uWind: { value: 1.1 },
        uColor: { value: new Color("#dfe9f5") },
        uShadowColor: { value: new Color(PALETTE.midnight).multiplyScalar(1.4) },
        uOpacity: { value: 0.55 },
      },
      transparent: true,
      depthWrite: false,
    });

    const mesh = new InstancedMesh(geometry, material, count);
    const matrix = new Matrix4();

    for (let i = 0; i < count; i++) {
      const isHigh = rand() > 0.88;
      const spread = CLOUD_LAYER.spread;
      const x = (rand() - 0.5) * spread * 2;
      const z = 40 - rand() * spread * 1.4;
      const y = isHigh ? 40 + rand() * 30 : CLOUD_LAYER.seaY - rand() * 14;
      matrix.setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);

      scales[i] = isHigh ? 8 + rand() * 10 : 14 + rand() * 22;
      seeds[i] = rand();
      drifts[i] = 0.5 + rand() * 0.9;
    }
    mesh.instanceMatrix.needsUpdate = true;

    geometry.setAttribute("aScale", new InstancedBufferAttribute(scales, 1));
    geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 1));
    geometry.setAttribute("aDrift", new InstancedBufferAttribute(drifts, 1));

    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    return { mesh, material };
  }, [count]);

  useEffect(() => {
    return () => {
      mesh.geometry.dispose();
      material.dispose();
    };
  }, [mesh, material]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return <primitive object={mesh} />;
}

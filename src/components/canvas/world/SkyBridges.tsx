"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { energyFragmentShader, energyVertexShader } from "@/shaders/energy";
import { BRIDGES, ISLANDS } from "@/constants/world";
import { PALETTE } from "@/constants/palette";

/** Light bridges arcing between islands, with a gentle catenary sag. */
export default function SkyBridges() {
  return (
    <>
      {BRIDGES.map(([a, b], i) => (
        <Bridge key={i} from={a} to={b} index={i} />
      ))}
    </>
  );
}

function Bridge({ from, to, index }: { from: number; to: number; index: number }) {
  const material = useRef<ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const a = new Vector3(...ISLANDS[from].position);
    const b = new Vector3(...ISLANDS[to].position);
    // Anchor at deck height near each island's rim
    a.y += 0.4;
    b.y += 0.4;
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= a.distanceTo(b) * 0.06; // sag
    const curve = new CatmullRomCurve3([a, mid, b]);
    return new TubeGeometry(curve, 40, 0.09, 6, false);
  }, [from, to]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: index * 3.1 },
      uColor: { value: new Color(PALETTE.cyan).lerp(new Color(PALETTE.neon), (index % 3) * 0.4) },
      uHotColor: { value: new Color("#ffffff") },
      uIntensity: { value: 0.5 },
      uFlowSpeed: { value: 0.5 },
    }),
    [index],
  );

  useFrame(({ clock }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime + index * 3.1;
  });

  return (
    <mesh geometry={geometry} renderOrder={1}>
      <shaderMaterial
        ref={material}
        vertexShader={energyVertexShader}
        fragmentShader={energyFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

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
import { RIVER_PATHS } from "@/constants/world";
import { PALETTE } from "@/constants/palette";

/** Plasma rivers flowing far beneath the islands. */
export default function EnergyRivers() {
  return (
    <>
      {RIVER_PATHS.map((path, i) => (
        <River key={i} path={path} index={i} />
      ))}
    </>
  );
}

function River({
  path,
  index,
}: {
  path: Array<[number, number, number]>;
  index: number;
}) {
  const material = useRef<ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const curve = new CatmullRomCurve3(
      path.map(([x, y, z]) => new Vector3(x, y, z)),
    );
    return new TubeGeometry(curve, 72, 0.6, 10, false);
  }, [path]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: index * 7.3 },
      uColor: { value: new Color(PALETTE.cyan) },
      uHotColor: { value: new Color("#eaffff") },
      uIntensity: { value: 1.15 },
      uFlowSpeed: { value: 0.9 + index * 0.2 },
    }),
    [index],
  );

  useFrame(({ clock }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime + index * 7.3;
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

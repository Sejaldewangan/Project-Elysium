"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, DoubleSide, Group, Mesh, ShaderMaterial } from "three";
import { coreFragmentShader, coreVertexShader } from "@/shaders/core";
import { energyFragmentShader, energyVertexShader } from "@/shaders/energy";
import { hologramFragmentShader, hologramVertexShader } from "@/shaders/hologram";
import { AI_TOWER } from "@/constants/world";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";
import { damp } from "@/utils/math";

const SPIRE_HEIGHT = AI_TOWER.coreY - 4;

/**
 * The central AI Tower — spire, levitating core, counter-rotating rings
 * and the light column that binds them. Heart of the city.
 */
export default function AITower() {
  return (
    <group position={AI_TOWER.base}>
      <Spire />
      <LightColumn />
      <Core />
    </group>
  );
}

function Spire() {
  return (
    <>
      {/* Pedestal */}
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[4.4, 5.2, 2, 10]} />
        <meshStandardMaterial color="#0d1430" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* Tapered spire */}
      <mesh position={[0, SPIRE_HEIGHT / 2 + 2, 0]}>
        <cylinderGeometry args={[0.7, 2.6, SPIRE_HEIGHT, 10, 1, true]} />
        <meshStandardMaterial color="#101b3c" roughness={0.35} metalness={0.8} />
      </mesh>
      {/* Emissive seams climbing the spire */}
      {[0.25, 0.5, 0.75].map((f) => (
        <mesh
          key={f}
          position={[0, 2 + SPIRE_HEIGHT * f, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[2.6 - 1.9 * f, 0.05, 6, 40]} />
          <meshBasicMaterial color={PALETTE.cyan} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

/** Vertical energy beam between spire tip and the core. */
function LightColumn() {
  const material = useRef<ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new Color(PALETTE.cyan) },
      uHotColor: { value: new Color("#ffffff") },
      uIntensity: { value: 0.9 },
      uFlowSpeed: { value: 1.6 },
    }),
    [],
  );

  useFrame(({ clock }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh position={[0, AI_TOWER.coreY - 2, 0]}>
      <cylinderGeometry args={[0.35, 0.5, 6, 12, 8, true]} />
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

function Core() {
  const group = useRef<Group>(null);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAwakening: { value: 0 },
      uColor: { value: new Color(PALETTE.cyan) },
      uDeepColor: { value: new Color(PALETTE.deep) },
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;

    if (group.current) {
      group.current.position.y = AI_TOWER.coreY + Math.sin(t * 0.5) * 0.5;
      group.current.rotation.y = t * 0.1;
    }
    if (ringA.current) {
      ringA.current.rotation.x = t * 0.4;
      ringA.current.rotation.z = t * 0.22;
    }
    if (ringB.current) {
      ringB.current.rotation.x = -t * 0.3;
      ringB.current.rotation.z = -t * 0.35;
    }
    if (material.current) {
      const u = material.current.uniforms;
      u.uTime.value = t;
      // The core awakens as assets load, and never sleeps again
      const { phase, loadProgress } = useExperienceStore.getState();
      const target = phase === "boot" ? loadProgress * 0.6 : 1;
      u.uAwakening.value = damp(u.uAwakening.value, target, 2, delta);
    }
  });

  return (
    <group ref={group} position={[0, AI_TOWER.coreY, 0]}>
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          useExperienceStore.getState().revealCoreHologram();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        <icosahedronGeometry args={[2.4, 12]} />
        <shaderMaterial
          ref={material}
          vertexShader={coreVertexShader}
          fragmentShader={coreFragmentShader}
          uniforms={uniforms}
        />
      </mesh>
      <SecretHologram />
      {/* Counter-rotating gyroscopic rings */}
      <mesh ref={ringA}>
        <torusGeometry args={[3.6, 0.06, 8, 72]} />
        <meshBasicMaterial color={PALETTE.cyan} toneMapped={false} />
      </mesh>
      <mesh ref={ringB}>
        <torusGeometry args={[4.5, 0.04, 8, 72]} />
        <meshBasicMaterial color={PALETTE.neon} toneMapped={false} />
      </mesh>
      <pointLight intensity={90} distance={70} color={PALETTE.cyan} />
    </group>
  );
}

/**
 * Easter egg: click the core and it projects a private transmission —
 * a golden data-glyph panel that fades after a few seconds.
 */
function SecretHologram() {
  const material = useRef<ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new Color(PALETTE.gold) },
      uIntensity: { value: 0 },
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = clock.elapsedTime;
    const visible =
      Date.now() < useExperienceStore.getState().coreHologramUntil;
    u.uIntensity.value = damp(u.uIntensity.value, visible ? 1.2 : 0, 3, delta);
  });

  return (
    <mesh position={[0, 5.5, 0]} renderOrder={6}>
      <planeGeometry args={[6, 3.6]} />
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

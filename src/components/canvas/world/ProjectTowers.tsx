"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  PointLight,
  ShaderMaterial,
} from "three";
import { holoTowerFragmentShader, holoTowerVertexShader } from "@/shaders/holoTower";
import { portalFragmentShader, portalVertexShader } from "@/shaders/portal";
import { PROJECTS } from "@/constants/experience";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";
import { damp, seededRandom } from "@/utils/math";
import type { ProjectEntry } from "@/types";

const ACCENT = {
  cyan: PALETTE.cyan,
  neon: PALETTE.neon,
  gold: PALETTE.gold,
};

const TOWER_HEIGHT = 15;

/** The three holographic project towers in District 03. */
export default function ProjectTowers() {
  return (
    <>
      {PROJECTS.map((project) => (
        <Tower key={project.id} project={project} />
      ))}
    </>
  );
}

function Tower({ project }: { project: ProjectEntry }) {
  const group = useRef<Group>(null);
  const towerMaterial = useRef<ShaderMaterial>(null);
  const portalMaterial = useRef<ShaderMaterial>(null);
  const emberMaterial = useRef<ShaderMaterial>(null);
  const light = useRef<PointLight>(null);

  const accent = ACCENT[project.accent];

  const towerUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivation: { value: 0 },
      uAccent: { value: new Color(accent) },
      uBodyColor: { value: new Color("#0a0f22") },
    }),
    [accent],
  );

  const portalUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uColor: { value: new Color(accent) },
    }),
    [accent],
  );

  // Ember particles that rise off the tower while it is lit
  const emberGeometry = useMemo(() => {
    const rand = seededRandom(project.tower[0] * 31 + 7);
    const count = 60;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const r = 2.2 + rand() * 1.4;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = rand() * TOWER_HEIGHT;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      seeds[i] = rand();
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new Float32BufferAttribute(seeds, 1));
    return geo;
  }, [project.tower]);

  const emberUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivation: { value: 0 },
      uColor: { value: new Color(accent) },
    }),
    [accent],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const { hoveredProject, focusedProject, phase } =
      useExperienceStore.getState();

    const isHovered = hoveredProject === project.id;
    const isFocused = phase === "focus" && focusedProject === project.id;

    const activationTarget = isFocused ? 1 : isHovered ? 0.85 : 0;
    const portalTarget = isFocused ? 1 : 0;

    if (towerMaterial.current) {
      const u = towerMaterial.current.uniforms;
      u.uTime.value = t;
      u.uActivation.value = damp(u.uActivation.value, activationTarget, 4, delta);
    }
    if (portalMaterial.current) {
      const u = portalMaterial.current.uniforms;
      u.uTime.value = t;
      u.uOpen.value = damp(u.uOpen.value, portalTarget, 2.5, delta);
    }
    if (emberMaterial.current) {
      const u = emberMaterial.current.uniforms;
      u.uTime.value = t;
      u.uActivation.value = towerMaterial.current
        ? towerMaterial.current.uniforms.uActivation.value
        : 0;
    }
    if (light.current && towerMaterial.current) {
      light.current.intensity =
        towerMaterial.current.uniforms.uActivation.value * 55;
    }
    if (group.current) {
      group.current.rotation.y = t * 0.04;
    }
  });

  const [x, y, z] = project.tower;

  return (
    <group position={[x, y, z]}>
      <group ref={group}>
        {/* The monolith */}
        <mesh position={[0, TOWER_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[2.2, 2.8, TOWER_HEIGHT, 6, 1]} />
          <shaderMaterial
            ref={towerMaterial}
            vertexShader={holoTowerVertexShader}
            fragmentShader={holoTowerFragmentShader}
            uniforms={towerUniforms}
            transparent
          />
        </mesh>
        {/* Crown beacon */}
        <mesh position={[0, TOWER_HEIGHT + 0.6, 0]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
      </group>

      {/* Rising embers — visible only while the tower is lit */}
      <points geometry={emberGeometry} frustumCulled={false}>
        <shaderMaterial
          ref={emberMaterial}
          vertexShader={emberVertexShader}
          fragmentShader={emberFragmentShader}
          uniforms={emberUniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>

      {/* Entry portal, floating before the tower face */}
      <mesh position={[0, 4.5, 3.4]} renderOrder={5}>
        <planeGeometry args={[5.2, 5.2]} />
        <shaderMaterial
          ref={portalMaterial}
          vertexShader={portalVertexShader}
          fragmentShader={portalFragmentShader}
          uniforms={portalUniforms}
          transparent
          depthWrite={false}
          side={DoubleSide}
          blending={AdditiveBlending}
        />
      </mesh>

      <pointLight
        ref={light}
        position={[0, TOWER_HEIGHT * 0.6, 0]}
        distance={40}
        color={accent}
        intensity={0}
      />
    </group>
  );
}

/** Embers: simple rising sparks, amplitude gated by activation. */
const emberVertexShader = /* glsl */ `
attribute float aSeed;

uniform float uTime;
uniform float uActivation;

varying float vAlpha;

void main() {
  vec3 pos = position;
  float cycle = fract(uTime * (0.05 + aSeed * 0.08) + aSeed);
  pos.y = cycle * ${TOWER_HEIGHT.toFixed(1)};
  pos.x += sin(uTime * (1.0 + aSeed) + aSeed * 40.0) * 0.4;
  pos.z += cos(uTime * (0.8 + aSeed) + aSeed * 40.0) * 0.4;

  vAlpha = uActivation * (1.0 - cycle) * 0.9;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = (2.0 + aSeed * 2.5) * (30.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const emberFragmentShader = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;
  float glow = pow(1.0 - d, 2.0);
  gl_FragColor = vec4(uColor * glow * vAlpha, glow * vAlpha);
}
`;

"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  Color,
  ConeGeometry,
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from "three";
import { buildingFragmentShader, buildingVertexShader } from "@/shaders/buildings";
import { ISLANDS, type IslandSpec } from "@/constants/world";
import { PALETTE } from "@/constants/palette";
import { seededRandom } from "@/utils/math";

const ACCENT_COLORS = {
  cyan: new Color(PALETTE.cyan),
  neon: new Color(PALETTE.neon),
  gold: new Color(PALETTE.gold),
};

/**
 * Every floating island: displaced rock beneath, platform deck, emissive
 * trim ring, and all buildings across all islands in ONE instanced draw call.
 */
export default function CityIslands() {
  return (
    <>
      {ISLANDS.map((island) => (
        <IslandBase key={island.id} island={island} />
      ))}
      <Buildings />
    </>
  );
}

/** Rock + platform + glowing trim for a single island. */
function IslandBase({ island }: { island: IslandSpec }) {
  const rockGeometry = useMemo(() => {
    const geo = new ConeGeometry(island.radius * 0.92, island.radius * 2.4, 9, 6);
    // Craggy displacement — deterministic from vertex position
    const pos = geo.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const h = Math.sin(v.x * 2.7 + island.seed) * Math.cos(v.z * 3.1 - island.seed);
      const radial = 1 + h * 0.22;
      pos.setXYZ(i, v.x * radial, v.y, v.z * radial);
    }
    geo.computeVertexNormals();
    return geo;
  }, [island]);

  useEffect(() => () => rockGeometry.dispose(), [rockGeometry]);

  const [x, y, z] = island.position;
  const accent = ACCENT_COLORS[island.accent];

  return (
    <group position={[x, y, z]}>
      {/* Rock, hanging point-down */}
      <mesh
        geometry={rockGeometry}
        position={[0, -island.radius * 1.2 - 0.6, 0]}
        rotation={[Math.PI, 0, 0]}
      >
        <meshStandardMaterial color="#0a0f1f" roughness={0.95} metalness={0.05} />
      </mesh>
      {/* Platform deck */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[island.radius, island.radius * 0.94, 0.8, 28]} />
        <meshStandardMaterial color="#0d1430" roughness={0.6} metalness={0.5} />
      </mesh>
      {/* Emissive trim ring — bloom catches this */}
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[island.radius * 0.985, 0.07, 8, 64]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** All buildings, one InstancedMesh. */
function Buildings() {
  const { mesh, material } = useMemo(() => {
    const specs: Array<{
      position: Vector3;
      scale: Vector3;
      rotationY: number;
      accent: Color;
      seed: number;
      windows: [number, number];
    }> = [];

    for (const island of ISLANDS) {
      const rand = seededRandom(island.seed);
      const [ix, iy, iz] = island.position;

      for (let b = 0; b < island.buildingCount; b++) {
        const angle = rand() * Math.PI * 2;
        // Keep the core island's center clear for the AI tower
        const minR = island.id === "core" ? 5.5 : 1.2;
        const r = minR + rand() * (island.radius * 0.82 - minR);
        const px = ix + Math.cos(angle) * r;
        const pz = iz + Math.sin(angle) * r;

        const width = 0.9 + rand() * 1.5;
        const depth = 0.9 + rand() * 1.5;
        // Towers shrink toward the island rim
        const rimFalloff = 1 - (r / island.radius) * 0.55;
        const height = (3 + rand() * 11) * rimFalloff + 2;

        const accentRoll = rand();
        const accent =
          accentRoll > 0.85
            ? ACCENT_COLORS.gold
            : ACCENT_COLORS[island.accent];

        specs.push({
          position: new Vector3(px, iy + height / 2, pz),
          scale: new Vector3(width, height, depth),
          rotationY: Math.floor(rand() * 4) * (Math.PI / 2) + (rand() - 0.5) * 0.2,
          accent,
          seed: rand(),
          windows: [
            Math.max(3, Math.round(width * 4)),
            Math.max(4, Math.round(height * 1.9)),
          ],
        });
      }
    }

    const count = specs.length;
    const geometry = new BoxGeometry(1, 1, 1);
    const accents = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const activations = new Float32Array(count);
    const windows = new Float32Array(count * 2);

    const material = new ShaderMaterial({
      vertexShader: buildingVertexShader,
      fragmentShader: buildingFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uBodyColor: { value: new Color("#0b1024") },
        uEmissiveBoost: { value: 1.0 },
      },
    });

    const mesh = new InstancedMesh(geometry, material, count);
    const matrix = new Matrix4();
    const quaternion = new Quaternion();

    specs.forEach((spec, i) => {
      quaternion.setFromEuler(new Euler(0, spec.rotationY, 0));
      matrix.compose(spec.position, quaternion, spec.scale);
      mesh.setMatrixAt(i, matrix);

      accents[i * 3] = spec.accent.r;
      accents[i * 3 + 1] = spec.accent.g;
      accents[i * 3 + 2] = spec.accent.b;
      seeds[i] = spec.seed;
      activations[i] = 0;
      windows[i * 2] = spec.windows[0];
      windows[i * 2 + 1] = spec.windows[1];
    });
    mesh.instanceMatrix.needsUpdate = true;

    geometry.setAttribute("aAccent", new InstancedBufferAttribute(accents, 3));
    geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 1));
    geometry.setAttribute("aActivation", new InstancedBufferAttribute(activations, 1));
    geometry.setAttribute("aWindows", new InstancedBufferAttribute(windows, 2));

    return { mesh, material };
  }, []);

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

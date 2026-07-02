"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Group, Mesh, MeshBasicMaterial } from "three";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";

const ORBIT_RADIUS = 210;
const ORBIT_HEIGHT = 130;
const ORBIT_SPEED = 0.018;

/**
 * A lone satellite tracing a slow orbit high above the city.
 * Its beacon blinks on a 3-second cycle. (Easter egg hook: Phase 10.)
 */
export default function Satellite() {
  const group = useRef<Group>(null);
  const beacon = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) {
      const angle = t * ORBIT_SPEED;
      group.current.position.set(
        Math.cos(angle) * ORBIT_RADIUS,
        ORBIT_HEIGHT + Math.sin(angle * 2) * 8,
        Math.sin(angle) * ORBIT_RADIUS - 60,
      );
      group.current.rotation.y = -angle + Math.PI / 2;
      group.current.rotation.z = 0.2;
    }
    if (beacon.current) {
      const boosted =
        Date.now() < useExperienceStore.getState().satelliteBoostUntil;
      // Sharp blink: 0.2s of every 3s — frantic strobing while boosted
      const period = boosted ? 0.5 : 3;
      const blink = t % period < 0.2 ? 1 : 0.05;
      beacon.current.scale.setScalar((0.6 + blink * 0.8) * (boosted ? 2.2 : 1));
      const material = beacon.current.material as MeshBasicMaterial;
      material.color.set(boosted ? new Color(PALETTE.cyan) : new Color(PALETTE.gold));
    }
  });

  return (
    <group ref={group}>
      {/* Bus */}
      <mesh>
        <boxGeometry args={[1.4, 1.1, 1.1]} />
        <meshStandardMaterial color="#1a2340" roughness={0.4} metalness={0.9} />
      </mesh>
      {/* Solar wings */}
      <mesh position={[2.4, 0, 0]}>
        <boxGeometry args={[3.2, 0.06, 1.4]} />
        <meshStandardMaterial color="#122a4d" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[-2.4, 0, 0]}>
        <boxGeometry args={[3.2, 0.06, 1.4]} />
        <meshStandardMaterial color="#122a4d" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Blinking beacon */}
      <mesh ref={beacon} position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshBasicMaterial color={PALETTE.gold} toneMapped={false} />
      </mesh>
    </group>
  );
}

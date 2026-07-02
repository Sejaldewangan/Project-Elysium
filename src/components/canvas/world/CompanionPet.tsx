"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, Mesh, Vector3 } from "three";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * The companion — a small AI drone that adopts you after the Konami code.
 * It hovers off the camera's right shoulder with lazy, puppy-like lag.
 */
export default function CompanionPet() {
  const companionActive = useExperienceStore((s) => s.companionActive);
  if (!companionActive) return null;
  return <Pet />;
}

function Pet() {
  const group = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const position = useRef(new Vector3(0, 0, 0));
  const desired = useRef(new Vector3());
  const offset = useRef(new Vector3());

  useFrame(({ camera, clock }, delta) => {
    if (!group.current) return;
    const t = clock.elapsedTime;

    // Shoulder position: right of and slightly below the camera's view
    offset.current
      .set(2.2, -0.8 + Math.sin(t * 1.7) * 0.25, -6)
      .applyQuaternion(camera.quaternion);
    desired.current.copy(camera.position).add(offset.current);

    // Lazy pursuit — it is a pet, not a turret
    const k = 1 - Math.exp(-2.2 * delta);
    position.current.lerp(desired.current, k);
    group.current.position.copy(position.current);
    group.current.quaternion.copy(camera.quaternion);

    if (ring.current) {
      ring.current.rotation.x = t * 1.4;
      ring.current.rotation.y = t * 0.9;
    }
  });

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[0.22, 1]} />
        <meshBasicMaterial color={PALETTE.gold} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <torusGeometry args={[0.38, 0.02, 6, 32]} />
        <meshBasicMaterial color={PALETTE.cyan} toneMapped={false} />
      </mesh>
      <pointLight intensity={4} distance={8} color={PALETTE.gold} />
    </group>
  );
}

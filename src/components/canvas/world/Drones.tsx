"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  Vector3,
} from "three";
import { DRONE_ROUTES } from "@/constants/world";
import { QUALITY_PRESETS } from "@/constants/experience";
import { PALETTE } from "@/constants/palette";
import { useExperienceStore } from "@/stores/useExperienceStore";
import { seededRandom } from "@/utils/math";

interface DroneState {
  route: CatmullRomCurve3;
  offset: number;
  speed: number;
  bobPhase: number;
}

/**
 * Courier drones threading the towers on closed loops.
 * Two instanced meshes (hull + nav light) share the same matrices.
 */
export default function Drones() {
  const quality = useExperienceStore((s) => s.quality);
  const count = QUALITY_PRESETS[quality].droneCount;

  const routes = useMemo(
    () =>
      DRONE_ROUTES.map(
        (points) =>
          new CatmullRomCurve3(
            points.map(([x, y, z]) => new Vector3(x, y, z)),
            true,
            "catmullrom",
            0.6,
          ),
      ),
    [],
  );

  const drones = useMemo<DroneState[]>(() => {
    const rand = seededRandom(2049);
    return Array.from({ length: count }, (_, i) => ({
      route: routes[i % routes.length],
      offset: rand(),
      speed: 0.012 + rand() * 0.015,
      bobPhase: rand() * Math.PI * 2,
    }));
  }, [count, routes]);

  const { hull, light, hullMaterial, lightMaterial } = useMemo(() => {
    const hullGeometry = new BoxGeometry(0.55, 0.14, 0.8);
    const hullMaterial = new MeshStandardMaterial({
      color: "#141c38",
      roughness: 0.4,
      metalness: 0.9,
    });
    const hull = new InstancedMesh(hullGeometry, hullMaterial, count);

    // Nav light baked into geometry space: under the nose
    const lightGeometry = new SphereGeometry(0.09, 8, 8);
    lightGeometry.translate(0, -0.06, 0.32);
    const lightMaterial = new MeshBasicMaterial({
      color: new Color(PALETTE.cyan).multiplyScalar(2.2),
      toneMapped: false,
    });
    const light = new InstancedMesh(lightGeometry, lightMaterial, count);

    hull.frustumCulled = false;
    light.frustumCulled = false;
    return { hull, light, hullMaterial, lightMaterial };
  }, [count]);

  useEffect(() => {
    return () => {
      hull.geometry.dispose();
      hullMaterial.dispose();
      light.geometry.dispose();
      lightMaterial.dispose();
    };
  }, [hull, light, hullMaterial, lightMaterial]);

  const dummy = useMemo(() => new Object3D(), []);
  const lookTarget = useRef(new Vector3());

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    drones.forEach((drone, i) => {
      const progress = (drone.offset + t * drone.speed) % 1;
      const pos = drone.route.getPointAt(progress);
      const ahead = drone.route.getPointAt((progress + 0.01) % 1);

      // Altitude bob so flight feels buoyant, not rail-mounted
      pos.y += Math.sin(t * 1.6 + drone.bobPhase) * 0.35;

      dummy.position.copy(pos);
      lookTarget.current.copy(ahead);
      lookTarget.current.y = pos.y;
      dummy.lookAt(lookTarget.current);
      // Bank into turns
      const tangent = drone.route.getTangentAt(progress);
      dummy.rotation.z = -tangent.x * 0.35;
      dummy.updateMatrix();

      hull.setMatrixAt(i, dummy.matrix);
      light.setMatrixAt(i, dummy.matrix);
    });

    hull.instanceMatrix.needsUpdate = true;
    light.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <primitive object={hull} />
      <primitive object={light} />
    </>
  );
}

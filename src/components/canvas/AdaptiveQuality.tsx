"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * Runtime safety net beneath the static device-tier detection.
 * drei's PerformanceMonitor watches real FPS; on sustained decline the
 * whole world sheds load (particles, clouds, drones, bloom) by stepping
 * the tier down. One-way: never upgrades mid-session, so quality can't
 * oscillate.
 */
export default function AdaptiveQuality() {
  const downgradeQuality = useExperienceStore((s) => s.downgradeQuality);

  return (
    <PerformanceMonitor
      // Consider < ~40fps a decline; sample over a few seconds
      bounds={() => [40, 61]}
      iterations={8}
      onDecline={downgradeQuality}
    />
  );
}

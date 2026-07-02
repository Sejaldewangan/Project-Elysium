"use client";

import { useEffect } from "react";
import { detectQualityTier } from "@/lib/quality";
import { useReducedMotionSync } from "@/hooks/useReducedMotion";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * Client-side bootstrap: resolves the device quality tier before the
 * heavy scene mounts and keeps accessibility preferences in sync.
 */
export default function ExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const setQuality = useExperienceStore((s) => s.setQuality);
  useReducedMotionSync();

  useEffect(() => {
    setQuality(detectQualityTier());
  }, [setQuality]);

  return <>{children}</>;
}

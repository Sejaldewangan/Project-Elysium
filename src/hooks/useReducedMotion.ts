"use client";

import { useEffect } from "react";
import { useExperienceStore } from "@/stores/useExperienceStore";

/** Watches prefers-reduced-motion and mirrors it into the experience store. */
export function useReducedMotionSync() {
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [setReducedMotion]);
}

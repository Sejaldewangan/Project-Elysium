"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollControls, scrollState } from "@/lib/scrollState";
import { useExperienceStore } from "@/stores/useExperienceStore";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis virtual scroll wired into GSAP's ticker.
 * Scroll does not move the page — it moves the camera. The DOM only
 * provides a runway (the spacer in page.tsx) whose progress we normalize.
 * Scroll is locked until the intro hands over control.
 */
export default function ScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", () => {
      scrollState.progress = lenis.limit > 0 ? lenis.scroll / lenis.limit : 0;
      scrollState.velocity = lenis.velocity;
      ScrollTrigger.update();
    });

    scrollControls.scrollToProgress = (progress: number) => {
      lenis.scrollTo(lenis.limit * progress, { duration: 2.4 });
    };

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Input stays locked while the city boots and the intro plays
    const applyPhase = (phase: string) => {
      if (phase === "explore") lenis.start();
      else lenis.stop();
    };
    applyPhase(useExperienceStore.getState().phase);
    const unsubscribe = useExperienceStore.subscribe(
      (s) => s.phase,
      applyPhase,
    );

    return () => {
      unsubscribe();
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}

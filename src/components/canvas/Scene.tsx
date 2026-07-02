"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import Experience from "./Experience";
import PostFX from "./effects/PostFX";
import DevTools from "./DevTools";
import AdaptiveQuality from "./AdaptiveQuality";
import { PALETTE } from "@/constants/palette";
import { QUALITY_PRESETS } from "@/constants/experience";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * The rendering engine root. Canvas configuration is driven entirely by
 * the resolved quality tier — DPR, shadows and the post chain all scale.
 */
export default function Scene() {
  const quality = useExperienceStore((s) => s.quality);
  const preset = QUALITY_PRESETS[quality];

  return (
    <Canvas
      dpr={[1, preset.dprMax]}
      camera={{ position: [0, 8, 42], fov: 42, near: 0.1, far: 600 }}
      shadows={preset.shadows}
      gl={{
        // AA comes from the post chain; MSAA on top of bloom is wasted work
        antialias: false,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(PALETTE.void);
      }}
    >
      <Suspense fallback={null}>
        <Experience />
        <PostFX />
      </Suspense>
      <AdaptiveQuality />
      {process.env.NODE_ENV === "development" && <DevTools />}
    </Canvas>
  );
}

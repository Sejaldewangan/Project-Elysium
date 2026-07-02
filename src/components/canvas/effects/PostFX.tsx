"use client";

import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { QUALITY_PRESETS } from "@/constants/experience";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * Cinematic grade: soft mipmap bloom, faint chromatic fringing, film grain
 * and a vignette. The performance tier skips the composer entirely.
 */
export default function PostFX() {
  const quality = useExperienceStore((s) => s.quality);
  const preset = QUALITY_PRESETS[quality];

  if (!preset.bloom) return null;

  return (
    <EffectComposer multisampling={quality === "cinematic" ? 4 : 0}>
      <Bloom
        intensity={0.85}
        luminanceThreshold={0.22}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <ChromaticAberration offset={[0.0009, 0.0004]} />
      <Vignette eskil={false} offset={0.22} darkness={0.78} />
      <Noise premultiply opacity={0.55} />
    </EffectComposer>
  );
}

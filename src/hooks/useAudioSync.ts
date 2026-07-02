"use client";

import { useEffect } from "react";
import { audio } from "@/lib/audio";
import { DISTRICTS } from "@/constants/experience";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * Binds the audio engine to the experience store:
 * - initializes on first user gesture (autoplay policy)
 * - mirrors the mute toggle
 * - retunes the ambient pad per district
 * - fires whooshes on tower entry/exit
 */
export function useAudioSync() {
  useEffect(() => {
    const initOnGesture = () => {
      audio.init();
      audio.setMuted(useExperienceStore.getState().muted);
    };
    window.addEventListener("pointerdown", initOnGesture, { once: true });
    window.addEventListener("keydown", initOnGesture, { once: true });

    const unsubMute = useExperienceStore.subscribe(
      (s) => s.muted,
      (muted) => audio.setMuted(muted),
    );
    const unsubDistrict = useExperienceStore.subscribe(
      (s) => s.activeDistrict,
      (district) => {
        const index = DISTRICTS.findIndex((d) => d.id === district);
        if (index >= 0) audio.setDistrict(index);
      },
    );
    const unsubFocus = useExperienceStore.subscribe(
      (s) => s.focusedProject,
      (project, previous) => {
        if (project !== previous) audio.whoosh();
      },
    );

    return () => {
      window.removeEventListener("pointerdown", initOnGesture);
      window.removeEventListener("keydown", initOnGesture);
      unsubMute();
      unsubDistrict();
      unsubFocus();
    };
  }, []);
}

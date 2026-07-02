"use client";

import { useEffect } from "react";
import { audio } from "@/lib/audio";
import { useExperienceStore } from "@/stores/useExperienceStore";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const SECRET_WORD = "elysium";

/**
 * Hidden input detectors:
 *  - Konami code → companion drone
 *  - typing "elysium" → developer credits
 */
export function useEasterEggs() {
  useEffect(() => {
    let konamiIndex = 0;
    let wordBuffer = "";

    const onKeyDown = (event: KeyboardEvent) => {
      // Konami sequence
      const expected = KONAMI[konamiIndex];
      if (
        event.key === expected ||
        event.key.toLowerCase() === expected.toLowerCase()
      ) {
        konamiIndex += 1;
        if (konamiIndex === KONAMI.length) {
          konamiIndex = 0;
          const store = useExperienceStore.getState();
          if (!store.companionActive) {
            audio.whoosh();
            store.activateCompanion();
          }
        }
      } else {
        konamiIndex = event.key === KONAMI[0] ? 1 : 0;
      }

      // Secret word
      if (/^[a-z]$/i.test(event.key)) {
        wordBuffer = (wordBuffer + event.key.toLowerCase()).slice(
          -SECRET_WORD.length,
        );
        if (wordBuffer === SECRET_WORD) {
          wordBuffer = "";
          audio.click();
          useExperienceStore.getState().setCreditsOpen(true);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

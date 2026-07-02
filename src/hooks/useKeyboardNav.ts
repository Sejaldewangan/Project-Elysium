"use client";

import { useEffect } from "react";
import { DISTRICTS } from "@/constants/experience";
import { scrollControls } from "@/lib/scrollState";
import { audio } from "@/lib/audio";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * Full keyboard control of the journey:
 *   ↓/→/PageDown  next district        ↑/←/PageUp  previous district
 *   Home/End      first/last district  M           mute toggle
 *   Escape        close menu / leave a tower
 */
export function useKeyboardNav() {
  useEffect(() => {
    const goTo = (index: number) => {
      const clamped = Math.max(0, Math.min(DISTRICTS.length - 1, index));
      audio.click();
      scrollControls.scrollToProgress(clamped / (DISTRICTS.length - 1));
    };

    const currentIndex = () =>
      DISTRICTS.findIndex(
        (d) => d.id === useExperienceStore.getState().activeDistrict,
      );

    const onKeyDown = (event: KeyboardEvent) => {
      const store = useExperienceStore.getState();

      if (event.key === "Escape") {
        if (store.creditsOpen) {
          store.setCreditsOpen(false);
        } else if (store.focusedProject) {
          store.setFocusedProject(null);
          store.setPhase("explore");
        } else if (store.menuOpen) {
          store.setMenuOpen(false);
        }
        return;
      }

      // Navigation only once the user has control
      if (store.phase !== "explore") return;
      // Don't hijack keys while typing in a focusable control
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;

      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
        case "PageDown":
          event.preventDefault();
          goTo(currentIndex() + 1);
          break;
        case "ArrowUp":
        case "ArrowLeft":
        case "PageUp":
          event.preventDefault();
          goTo(currentIndex() - 1);
          break;
        case "Home":
          event.preventDefault();
          goTo(0);
          break;
        case "End":
          event.preventDefault();
          goTo(DISTRICTS.length - 1);
          break;
        case "m":
        case "M":
          store.toggleMuted();
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

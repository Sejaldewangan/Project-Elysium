"use client";

import { MotionConfig } from "framer-motion";
import HUD from "./HUD";
import Loader from "./Loader";
import IntroSequence from "./IntroSequence";
import DistrictOverlay from "./DistrictOverlay";
import ProjectDetail from "./ProjectDetail";
import Toast from "./Toast";
import CreditsPanel from "./CreditsPanel";
import ConstellationPuzzle from "./ConstellationPuzzle";
import AIOrb from "@/components/ui/AIOrb";
import { useAudioSync } from "@/hooks/useAudioSync";
import { useKeyboardNav } from "@/hooks/useKeyboardNav";
import { useEasterEggs } from "@/hooks/useEasterEggs";

/** Everything that lives above the canvas. */
export default function UIRoot() {
  useAudioSync();
  useKeyboardNav();
  useEasterEggs();

  return (
    // reducedMotion="user" collapses every framer-motion animation to a
    // crossfade when the OS asks for less motion
    <MotionConfig reducedMotion="user">
      <Loader />
      <IntroSequence />
      <HUD />
      <DistrictOverlay />
      <ConstellationPuzzle />
      <ProjectDetail />
      <CreditsPanel />
      <Toast />
      <AIOrb />
    </MotionConfig>
  );
}

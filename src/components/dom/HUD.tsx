"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import { DISTRICTS } from "@/constants/experience";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * Persistent heads-up chrome: district readout (top-left), journey
 * progress rail (left edge), sound toggle (top-right), scroll hint.
 */
export default function HUD() {
  const phase = useExperienceStore((s) => s.phase);
  const activeDistrict = useExperienceStore((s) => s.activeDistrict);
  const muted = useExperienceStore((s) => s.muted);
  const toggleMuted = useExperienceStore((s) => s.toggleMuted);

  const district = DISTRICTS.find((d) => d.id === activeDistrict)!;
  const [hintDismissed, setHintDismissed] = useState(false);

  useEffect(() => {
    if (phase !== "explore" || hintDismissed) return;
    const dismiss = () => setHintDismissed(true);
    window.addEventListener("wheel", dismiss, { once: true, passive: true });
    window.addEventListener("touchmove", dismiss, { once: true, passive: true });
    return () => {
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchmove", dismiss);
    };
  }, [phase, hintDismissed]);

  if (phase !== "explore" && phase !== "focus") return null;

  return (
    <>
      {/* District readout */}
      <div className="pointer-events-none fixed top-6 left-6 z-40 md:top-10 md:left-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={district.id}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono text-[10px] tracking-[0.4em] text-cyan/80">
              {district.designation}
            </p>
            <p className="mt-1 font-display text-lg font-light tracking-[0.2em] text-frost">
              {district.name.toUpperCase()}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Journey rail */}
      <div
        className="pointer-events-none fixed top-1/2 left-6 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 md:flex"
        aria-hidden="true"
      >
        {DISTRICTS.map((d) => (
          <span
            key={d.id}
            className={`block w-px transition-all duration-700 ${
              d.id === activeDistrict
                ? "h-10 bg-cyan shadow-[0_0_8px_rgba(92,225,255,0.8)]"
                : "h-5 bg-frost/20"
            }`}
          />
        ))}
      </div>

      {/* Sound toggle */}
      <button
        onClick={toggleMuted}
        aria-label={muted ? "Unmute sound" : "Mute sound"}
        aria-pressed={!muted}
        className="pointer-events-auto fixed top-6 right-6 z-50 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-frost/15 bg-midnight/50 text-frost/80 backdrop-blur-md transition-colors duration-300 hover:border-cyan/50 hover:text-cyan md:top-10 md:right-10"
      >
        {muted ? <HiSpeakerXMark size={16} /> : <HiSpeakerWave size={16} />}
      </button>

      {/* Scroll hint */}
      <AnimatePresence>
        {phase === "explore" && !hintDismissed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="pointer-events-none fixed bottom-8 left-1/2 z-40 -translate-x-1/2 text-center"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto mb-2 h-8 w-px bg-gradient-to-b from-transparent via-cyan/70 to-transparent"
            />
            <p className="font-mono text-[10px] tracking-[0.45em] text-frost-dim">
              SCROLL TO NAVIGATE
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { useExperienceStore } from "@/stores/useExperienceStore";

const BOOT_LINES = [
  "CALIBRATING GRAVITIC KEELS",
  "WAKING SENTIENT CORE",
  "CHARGING PLASMA GRID",
  "WEAVING HOLO FABRIC",
  "CLEARANCE GRANTED — WELCOME TO ELYSIUM",
];

/**
 * Boot scene: the AI core assembles itself from ring fragments while the
 * city's systems come online. Progress is integrated into the animation —
 * no spinner anywhere.
 */
export default function Loader() {
  const phase = useExperienceStore((s) => s.phase);
  const [progress, setProgress] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (phase !== "boot" || started.current) return;
    started.current = true;

    const state = { value: 0 };
    const tween = gsap.to(state, {
      value: 1,
      duration: 3.2,
      ease: "power1.inOut",
      onUpdate: () => {
        const v = state.value;
        setProgress(v);
        setLineIndex(Math.min(BOOT_LINES.length - 1, Math.floor(v * BOOT_LINES.length)));
        useExperienceStore.getState().setLoadProgress(v);
      },
      onComplete: () => {
        const store = useExperienceStore.getState();
        // Reduced motion skips the cinematic descent entirely
        store.setPhase(store.reducedMotion ? "explore" : "intro");
      },
    });

    return () => {
      tween.kill();
    };
  }, [phase]);

  const percent = Math.round(progress * 100);

  return (
    <AnimatePresence>
      {phase === "boot" && (
        <motion.div
          exit={{ opacity: 0, transition: { duration: 1.1, ease: "easeInOut" } }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-void"
          role="status"
          aria-live="polite"
          aria-label={`Loading Elysium, ${percent} percent`}
        >
          {/* The assembling core */}
          <div className="relative h-36 w-36" aria-hidden="true">
            {/* Outer ring fragments converge as progress rises */}
            {[0, 1, 2].map((ring) => (
              <motion.span
                key={ring}
                className="absolute inset-0 rounded-full border border-cyan/40"
                style={{
                  borderStyle: "dashed",
                  scale: 1 + ring * 0.18,
                }}
                animate={{
                  rotate: ring % 2 === 0 ? 360 : -360,
                  opacity: 0.25 + progress * 0.6,
                }}
                transition={{
                  rotate: {
                    duration: 9 - ring * 2.4,
                    repeat: Infinity,
                    ease: "linear",
                  },
                  opacity: { duration: 0.2 },
                }}
              />
            ))}
            {/* The core itself, growing with progress */}
            <motion.span
              className="absolute top-1/2 left-1/2 block rounded-full bg-gradient-to-br from-cyan via-cyan/80 to-neon"
              style={{
                width: 20 + progress * 44,
                height: 20 + progress * 44,
                x: "-50%",
                y: "-50%",
                boxShadow: `0 0 ${24 + progress * 60}px rgba(92,225,255,${0.35 + progress * 0.45})`,
              }}
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Percentage lives inside the animation */}
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold tracking-widest text-void">
              {percent}
            </span>
          </div>

          <motion.p
            key={lineIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 font-mono text-[10px] tracking-[0.4em] text-frost-dim"
          >
            {BOOT_LINES[lineIndex]}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

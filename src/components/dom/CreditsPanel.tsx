"use client";

import { AnimatePresence, motion } from "framer-motion";
import GlassPanel from "@/components/ui/GlassPanel";
import MagneticButton from "@/components/ui/MagneticButton";
import { useExperienceStore } from "@/stores/useExperienceStore";

const CREDITS = [
  { role: "WORLD ENGINE", name: "React Three Fiber · three.js" },
  { role: "MOTION", name: "GSAP · Framer Motion · Lenis" },
  { role: "LIGHT & ATMOSPHERE", name: "Hand-written GLSL" },
  { role: "SOUNDSCAPE", name: "Web Audio API — no samples, only math" },
  { role: "CITY PLANNING", name: "A deterministic seed named 1337" },
];

/** Hidden credits — summoned by typing "elysium". */
export default function CreditsPanel() {
  const creditsOpen = useExperienceStore((s) => s.creditsOpen);
  const setCreditsOpen = useExperienceStore((s) => s.setCreditsOpen);

  return (
    <AnimatePresence>
      {creditsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-void/60 px-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Developer credits"
          onClick={() => setCreditsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md"
          >
            <GlassPanel accent="gold" className="p-8 text-center">
              <p className="font-mono text-[10px] tracking-[0.45em] text-gold/80">
                TRANSMISSION · EYES ONLY
              </p>
              <h3 className="mt-3 font-display text-2xl font-light tracking-[0.2em] text-frost">
                THE BUILDERS
              </h3>
              <ul className="mt-6 flex flex-col gap-4">
                {CREDITS.map((credit, i) => (
                  <motion.li
                    key={credit.role}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.1 }}
                  >
                    <p className="font-mono text-[9px] tracking-[0.35em] text-frost-dim">
                      {credit.role}
                    </p>
                    <p className="mt-0.5 text-sm text-frost/90">{credit.name}</p>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 flex justify-center">
                <MagneticButton
                  ariaLabel="Close credits"
                  onClick={() => setCreditsOpen(false)}
                >
                  CLOSE CHANNEL
                </MagneticButton>
              </div>
            </GlassPanel>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

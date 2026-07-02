"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DISTRICTS } from "@/constants/experience";
import { audio } from "@/lib/audio";
import { scrollControls } from "@/lib/scrollState";
import { useExperienceStore } from "@/stores/useExperienceStore";

/**
 * The floating AI Orb — Elysium's only navigation. Click to expand a
 * holographic district index; selecting one flies the camera there.
 */
export default function AIOrb() {
  const menuOpen = useExperienceStore((s) => s.menuOpen);
  const setMenuOpen = useExperienceStore((s) => s.setMenuOpen);
  const activeDistrict = useExperienceStore((s) => s.activeDistrict);
  const phase = useExperienceStore((s) => s.phase);
  const clickTimes = useRef<number[]>([]);

  if (phase !== "explore" && phase !== "focus") return null;

  const navigate = (index: number) => {
    audio.click();
    scrollControls.scrollToProgress(index / (DISTRICTS.length - 1));
    setMenuOpen(false);
  };

  return (
    <nav
      aria-label="District navigation"
      className="pointer-events-auto fixed right-6 bottom-6 z-50 flex flex-col items-end gap-3 md:right-10 md:bottom-10"
    >
      <AnimatePresence>
        {menuOpen && (
          <motion.ul
            initial={{ opacity: 0, y: 16, scale: 0.92, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, scale: 0.95, filter: "blur(6px)" }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-1 rounded-2xl border border-frost/10 bg-midnight/60 p-2 backdrop-blur-2xl shadow-[0_0_50px_-12px_rgba(92,225,255,0.4)]"
          >
            {DISTRICTS.map((district, index) => {
              const isActive = district.id === activeDistrict;
              return (
                <motion.li
                  key={district.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index, duration: 0.3 }}
                >
                  <button
                    onClick={() => navigate(index)}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex w-52 items-center justify-between rounded-xl px-4 py-2.5 text-left transition-colors duration-200 hover:bg-frost/5 ${
                      isActive ? "bg-cyan/10" : ""
                    }`}
                  >
                    <span className="font-mono text-[10px] tracking-[0.3em] text-frost-dim">
                      {district.designation}
                    </span>
                    <span
                      className={`font-display text-sm font-light tracking-wider ${
                        isActive ? "text-cyan" : "text-frost/90"
                      }`}
                    >
                      {district.name}
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => {
          audio.click();
          // Easter egg: 7 rapid presses amplify the satellite uplink
          const now = Date.now();
          clickTimes.current = clickTimes.current
            .filter((time) => now - time < 3000)
            .concat(now);
          if (clickTimes.current.length >= 7) {
            clickTimes.current = [];
            useExperienceStore.getState().boostSatellite();
          }
          setMenuOpen(!menuOpen);
        }}
        onPointerEnter={() => audio.hover()}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="animate-orb-pulse relative grid h-14 w-14 cursor-pointer place-items-center rounded-full border border-cyan/40 bg-midnight/70 backdrop-blur-xl"
      >
        {/* The orb's iris */}
        <motion.span
          aria-hidden="true"
          animate={{
            scale: menuOpen ? 0.55 : [1, 1.15, 1],
            opacity: menuOpen ? 1 : [0.8, 1, 0.8],
          }}
          transition={
            menuOpen
              ? { duration: 0.3 }
              : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="block h-4 w-4 rounded-full bg-gradient-to-br from-cyan to-neon"
        />
        {/* Orbiting mote */}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute inset-1"
        >
          <span className="absolute top-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold" />
        </motion.span>
      </motion.button>
    </nav>
  );
}

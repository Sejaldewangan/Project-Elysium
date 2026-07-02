"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "@/lib/audio";
import { useExperienceStore } from "@/stores/useExperienceStore";

/** Star positions as viewport percentages — the Orion-E asterism. */
const STARS: Array<{ id: number; x: number; y: number }> = [
  { id: 0, x: 16, y: 22 },
  { id: 1, x: 27, y: 12 },
  { id: 2, x: 38, y: 26 },
  { id: 3, x: 30, y: 40 },
  { id: 4, x: 17, y: 44 },
];

/** Connection order once solved. */
const EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
];

/**
 * Archive district puzzle: five faint gold stars hide on the left of the
 * frame. Light all five and the constellation draws itself.
 */
export default function ConstellationPuzzle() {
  const phase = useExperienceStore((s) => s.phase);
  const activeDistrict = useExperienceStore((s) => s.activeDistrict);
  const solved = useExperienceStore((s) => s.constellationSolved);
  const solveConstellation = useExperienceStore((s) => s.solveConstellation);
  const [lit, setLit] = useState<Set<number>>(new Set());

  const visible = phase === "explore" && activeDistrict === "archive";

  const light = (id: number) => {
    if (solved) return;
    audio.hover();
    const next = new Set(lit);
    next.add(id);
    setLit(next);
    if (next.size === STARS.length) {
      audio.whoosh();
      solveConstellation();
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-20 hidden md:block"
          aria-hidden={solved ? undefined : "true"}
        >
          {/* Constellation lines, drawn on completion */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {solved &&
              EDGES.map(([a, b], i) => (
                <motion.line
                  key={i}
                  x1={`${STARS[a].x}%`}
                  y1={`${STARS[a].y}%`}
                  x2={`${STARS[b].x}%`}
                  y2={`${STARS[b].y}%`}
                  stroke="rgba(230,192,122,0.55)"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: i * 0.25, duration: 0.6 }}
                />
              ))}
          </svg>

          {STARS.map((star) => {
            const isLit = solved || lit.has(star.id);
            return (
              <button
                key={star.id}
                onClick={() => light(star.id)}
                aria-label={`Chart star ${star.id + 1} of ${STARS.length}`}
                className="pointer-events-auto absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
                style={{ left: `${star.x}%`, top: `${star.y}%` }}
              >
                <span
                  className={`block h-1.5 w-1.5 rounded-full transition-all duration-700 ${
                    isLit
                      ? "bg-gold shadow-[0_0_14px_3px_rgba(230,192,122,0.7)]"
                      : "bg-frost/25 shadow-none hover:bg-gold/60"
                  } mx-auto mt-[9px]`}
                />
              </button>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

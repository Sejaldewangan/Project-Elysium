"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import GlassPanel from "@/components/ui/GlassPanel";

const EXPERIMENTS = [
  {
    code: "XP-041",
    name: "Chrono Lattice",
    status: "CONTAINED",
    note: "A crystal that remembers the next second instead of the last one.",
  },
  {
    code: "XP-107",
    name: "Whisper Engine",
    status: "ACTIVE",
    note: "Converts ambient thought-noise into usable computation. Ethics review pending.",
  },
  {
    code: "XP-233",
    name: "Void Bloom",
    status: "UNSTABLE",
    note: "A flower that grows in vacuum. It is getting larger. We stopped watering it.",
  },
];

const STATUS_COLOR: Record<string, string> = {
  CONTAINED: "text-cyan",
  ACTIVE: "text-gold",
  UNSTABLE: "text-neon",
};

export default function LaboratoryContent() {
  const [revealed, setRevealed] = useState<string | null>(null);

  return (
    <ul className="flex flex-col gap-3">
      {EXPERIMENTS.map((xp, i) => (
        <motion.li
          key={xp.code}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.08, duration: 0.5 }}
        >
          <GlassPanel accent="neon" className="overflow-hidden">
            <button
              onClick={() => setRevealed(revealed === xp.code ? null : xp.code)}
              aria-expanded={revealed === xp.code}
              className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left"
            >
              <span className="font-mono text-[11px] tracking-[0.3em] text-frost">
                {xp.code} · {xp.name.toUpperCase()}
              </span>
              <span
                className={`font-mono text-[10px] tracking-[0.2em] ${STATUS_COLOR[xp.status]} ${
                  xp.status === "UNSTABLE" ? "animate-pulse" : ""
                }`}
              >
                {xp.status}
              </span>
            </button>
            <motion.div
              initial={false}
              animate={{ height: revealed === xp.code ? "auto" : 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <p className="px-4 pb-4 text-xs leading-relaxed text-frost-dim">
                {xp.note}
              </p>
            </motion.div>
          </GlassPanel>
        </motion.li>
      ))}
    </ul>
  );
}

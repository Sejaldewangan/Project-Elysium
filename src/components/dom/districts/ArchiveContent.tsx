"use client";

import { motion } from "framer-motion";
import GlassPanel from "@/components/ui/GlassPanel";

const LOG_ENTRIES = [
  {
    cycle: "CYCLE 2141.003",
    text: "First island raised above the storm layer. The engineers wept, then filed the paperwork.",
  },
  {
    cycle: "CYCLE 2147.219",
    text: "Helios Gate came online. Night in the city has been optional ever since.",
  },
  {
    cycle: "CYCLE 2149.077",
    text: "The Zephyr swarm learned to sing in wind corridors. Nobody taught it. Nobody stopped it.",
  },
  {
    cycle: "CYCLE 2151.842",
    text: "Mnemosyne accepted its millionth memory. It says it remembers the first one most fondly.",
  },
];

export default function ArchiveContent() {
  return (
    <GlassPanel accent="gold" className="max-h-[46vh] overflow-y-auto p-1">
      <ul className="flex flex-col">
        {LOG_ENTRIES.map((entry, i) => (
          <motion.li
            key={entry.cycle}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.1, duration: 0.5 }}
            className="border-b border-frost/5 p-4 last:border-none"
          >
            <p className="font-mono text-[10px] tracking-[0.3em] text-gold/80">
              {entry.cycle}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-frost-dim">
              {entry.text}
            </p>
          </motion.li>
        ))}
      </ul>
    </GlassPanel>
  );
}

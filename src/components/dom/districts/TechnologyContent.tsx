"use client";

import { motion } from "framer-motion";
import {
  HiBolt,
  HiCloud,
  HiCpuChip,
  HiCubeTransparent,
} from "react-icons/hi2";
import GlassPanel from "@/components/ui/GlassPanel";

const SYSTEMS = [
  {
    icon: HiCpuChip,
    name: "SENTIENT CORE",
    detail: "A self-balancing intelligence routing every watt and every signal in the city.",
  },
  {
    icon: HiBolt,
    name: "PLASMA GRID",
    detail: "Starlight harvested in orbit, condensed into the rivers that run below the islands.",
  },
  {
    icon: HiCloud,
    name: "GRAVITIC KEELS",
    detail: "Each island floats on inverted mass — anchored to nothing, drifting by design.",
  },
  {
    icon: HiCubeTransparent,
    name: "HOLO FABRIC",
    detail: "Light given surface tension. Every billboard, bridge and panel is woven from it.",
  },
];

export default function TechnologyContent() {
  return (
    <ul className="flex flex-col gap-3">
      {SYSTEMS.map((system, i) => (
        <motion.li
          key={system.name}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.08, duration: 0.5 }}
        >
          <GlassPanel className="flex items-start gap-4 p-4">
            <system.icon
              className="mt-0.5 shrink-0 animate-pulse text-cyan"
              size={18}
              aria-hidden="true"
            />
            <div>
              <p className="font-mono text-[11px] tracking-[0.3em] text-frost">
                {system.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-frost-dim">
                {system.detail}
              </p>
            </div>
          </GlassPanel>
        </motion.li>
      ))}
    </ul>
  );
}

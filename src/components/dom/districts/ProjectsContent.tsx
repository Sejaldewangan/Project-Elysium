"use client";

import { motion } from "framer-motion";
import { PROJECTS } from "@/constants/experience";
import GlassPanel from "@/components/ui/GlassPanel";
import TiltCard from "@/components/ui/TiltCard";
import { useExperienceStore } from "@/stores/useExperienceStore";

const ACCENT_TEXT = {
  cyan: "text-cyan",
  neon: "text-neon",
  gold: "text-gold",
};

/**
 * Holographic project index. Hover floods the matching tower with light;
 * click flies the camera inside (flight lands in Phase 6).
 */
export default function ProjectsContent() {
  const setHoveredProject = useExperienceStore((s) => s.setHoveredProject);

  const enterTower = (id: string) => {
    const store = useExperienceStore.getState();
    store.setHoveredProject(null);
    store.setFocusedProject(id);
    store.setPhase("focus");
  };

  return (
    <ul className="flex flex-col gap-3">
      {PROJECTS.map((project, i) => (
        <motion.li
          key={project.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.08, duration: 0.5 }}
        >
          <TiltCard
            onClick={() => enterTower(project.id)}
            onHoverChange={(hovered) =>
              setHoveredProject(hovered ? project.id : null)
            }
          >
            <GlassPanel accent={project.accent} className="p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-base font-light tracking-[0.15em] text-frost">
                  {project.title.toUpperCase()}
                </p>
                <p className={`font-mono text-[10px] ${ACCENT_TEXT[project.accent]}`}>
                  {project.year}
                </p>
              </div>
              <p className="mt-1 font-mono text-[10px] tracking-[0.25em] text-frost-dim">
                {project.category.toUpperCase()}
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-cyan/60">
                ENTER TOWER →
              </p>
            </GlassPanel>
          </TiltCard>
        </motion.li>
      ))}
    </ul>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiArrowUturnLeft } from "react-icons/hi2";
import { PROJECTS } from "@/constants/experience";
import GlassPanel from "@/components/ui/GlassPanel";
import MagneticButton from "@/components/ui/MagneticButton";
import { useExperienceStore } from "@/stores/useExperienceStore";

const ACCENT_TEXT = {
  cyan: "text-cyan",
  neon: "text-neon",
  gold: "text-gold",
};

/**
 * Inside a project tower: holographic dossier panels.
 * Mounts when focusedProject is set; the camera flight into the tower
 * (Phase 6) fires the same store transition.
 */
export default function ProjectDetail() {
  const focusedProject = useExperienceStore((s) => s.focusedProject);
  const project = PROJECTS.find((p) => p.id === focusedProject);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Move keyboard focus into the dossier once it opens
  useEffect(() => {
    if (!project) return;
    const timer = window.setTimeout(() => dialogRef.current?.focus(), 1200);
    return () => window.clearTimeout(timer);
  }, [project]);

  const leaveTower = () => {
    const store = useExperienceStore.getState();
    store.setFocusedProject(null);
    store.setPhase("explore");
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-void/50 px-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} dossier`}
          ref={dialogRef}
          tabIndex={-1}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.94, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 30, scale: 0.96, filter: "blur(10px)" }}
            // Delay lets the camera flight land before the dossier unfolds
            transition={{ duration: 0.7, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl"
          >
            <GlassPanel accent={project.accent} className="p-8">
              <p className={`font-mono text-[10px] tracking-[0.4em] ${ACCENT_TEXT[project.accent]}`}>
                {project.category.toUpperCase()} · EST. {project.year}
              </p>
              <h3 className="mt-3 font-display text-3xl font-light tracking-[0.1em] text-frost">
                {project.title.toUpperCase()}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-frost-dim">
                {project.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {project.stack.map((tech, i) => (
                  <motion.span
                    key={tech}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.08 }}
                    className="rounded-full border border-frost/15 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-frost/80"
                  >
                    {tech.toUpperCase()}
                  </motion.span>
                ))}
              </div>

              <div className="mt-8 flex justify-end">
                <MagneticButton
                  ariaLabel="Leave the tower"
                  onClick={leaveTower}
                >
                  <span className="flex items-center gap-2">
                    <HiArrowUturnLeft size={12} aria-hidden="true" />
                    RETURN TO CITY
                  </span>
                </MagneticButton>
              </div>
            </GlassPanel>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

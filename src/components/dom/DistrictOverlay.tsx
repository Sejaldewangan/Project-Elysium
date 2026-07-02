"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DISTRICTS } from "@/constants/experience";
import { useExperienceStore } from "@/stores/useExperienceStore";
import TechnologyContent from "./districts/TechnologyContent";
import ProjectsContent from "./districts/ProjectsContent";
import LaboratoryContent from "./districts/LaboratoryContent";
import ArchiveContent from "./districts/ArchiveContent";
import ContactContent from "./districts/ContactContent";
import type { DistrictId } from "@/types";

const CONTENT: Partial<Record<DistrictId, React.ComponentType>> = {
  technology: TechnologyContent,
  projects: ProjectsContent,
  laboratory: LaboratoryContent,
  archive: ArchiveContent,
  contact: ContactContent,
};

/**
 * The narrative layer. As the camera arrives in a district, its content
 * materializes on the right side of the frame; Arrival stays pure vista.
 */
export default function DistrictOverlay() {
  const phase = useExperienceStore((s) => s.phase);
  const activeDistrict = useExperienceStore((s) => s.activeDistrict);
  const focusedProject = useExperienceStore((s) => s.focusedProject);

  if (phase !== "explore" || focusedProject) return null;

  const district = DISTRICTS.find((d) => d.id === activeDistrict)!;
  const Content = CONTENT[district.id];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-end px-6 md:px-16">
      <AnimatePresence mode="wait">
        <motion.section
          key={district.id}
          aria-label={`${district.designation} — ${district.name}`}
          initial={{ opacity: 0, x: 40, filter: "blur(8px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -30, filter: "blur(8px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <p className="font-mono text-[10px] tracking-[0.45em] text-cyan/70">
            {district.designation}
          </p>
          <h2 className="mt-2 font-display text-3xl font-light tracking-[0.12em] text-frost md:text-4xl">
            {district.name.toUpperCase()}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-frost-dim">
            {district.tagline}
          </p>
          {Content && (
            <div className="pointer-events-auto mt-6">
              <Content />
            </div>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

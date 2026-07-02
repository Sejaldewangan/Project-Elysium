"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExperienceStore } from "@/stores/useExperienceStore";

/** Transient system messages — bottom center, self-dismissing. */
export default function Toast() {
  const toast = useExperienceStore((s) => s.toast);
  const setToast = useExperienceStore((s) => s.setToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast, setToast]);

  return (
    <div
      className="pointer-events-none fixed bottom-24 left-1/2 z-[70] -translate-x-1/2"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast}
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-full border border-gold/40 bg-midnight/70 px-6 py-2 font-mono text-[10px] tracking-[0.35em] text-gold backdrop-blur-xl shadow-[0_0_30px_-8px_rgba(230,192,122,0.5)]"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

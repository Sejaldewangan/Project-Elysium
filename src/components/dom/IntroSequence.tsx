"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { buildIntroTimeline, skipIntro } from "@/animations/introTimeline";
import { INTRO } from "@/constants/experience";
import { useExperienceStore } from "@/stores/useExperienceStore";

const TITLE = "PROJECT ELYSIUM";

type TitleStage = "hidden" | "visible" | "dissolving";

/**
 * The cinematic descent. A GSAP timeline flies the camera down through
 * the clouds (via introState); this component owns the title reveal,
 * its dissolution into drifting particles, and the skip affordance.
 */
export default function IntroSequence() {
  const phase = useExperienceStore((s) => s.phase);
  const [titleStage, setTitleStage] = useState<TitleStage>("hidden");
  const [canSkip, setCanSkip] = useState(false);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (phase !== "intro") return;

    const tl = buildIntroTimeline({
      onTitleIn: () => setTitleStage("visible"),
      onTitleOut: () => setTitleStage("dissolving"),
      onComplete: () => useExperienceStore.getState().setPhase("explore"),
    });
    timeline.current = tl;

    const skipTimer = window.setTimeout(
      () => setCanSkip(true),
      INTRO.skipAfter * 1000,
    );

    return () => {
      window.clearTimeout(skipTimer);
      tl.kill();
      timeline.current = null;
    };
  }, [phase]);

  if (phase !== "intro") return null;

  return (
    <div className="fixed inset-0 z-50" aria-label="Cinematic introduction">
      {/* Title */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <AnimatePresence>
          {titleStage !== "hidden" && (
            <h1
              className="flex gap-[0.4em] font-display text-3xl font-light tracking-[0.35em] text-frost md:text-5xl"
              aria-label={TITLE}
            >
              {TITLE.split("").map((char, i) =>
                char === " " ? (
                  <span key={i} className="w-[0.5em]" aria-hidden="true" />
                ) : (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 24, filter: "blur(12px)" }}
                    animate={
                      titleStage === "visible"
                        ? {
                            opacity: 1,
                            y: 0,
                            x: 0,
                            filter: "blur(0px)",
                            transition: {
                              delay: i * 0.045,
                              duration: 1.1,
                              ease: [0.16, 1, 0.3, 1],
                            },
                          }
                        : {
                            // Dissolve: every glyph drifts apart like ash
                            opacity: 0,
                            y: -30 - (i % 5) * 14,
                            x: (i % 2 === 0 ? -1 : 1) * (10 + (i % 7) * 8),
                            filter: "blur(10px)",
                            transition: {
                              delay: i * 0.03,
                              duration: 1.4,
                              ease: "easeIn",
                            },
                          }
                    }
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ),
              )}
            </h1>
          )}
        </AnimatePresence>
      </div>

      {/* Skip — only after the mandatory 8 seconds */}
      <AnimatePresence>
        {canSkip && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => timeline.current && skipIntro(timeline.current)}
            className="pointer-events-auto absolute right-8 bottom-8 cursor-pointer border-b border-frost/30 pb-0.5 font-mono text-[10px] tracking-[0.4em] text-frost-dim transition-colors duration-300 hover:border-cyan hover:text-cyan"
          >
            SKIP DESCENT
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

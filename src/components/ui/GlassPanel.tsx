"use client";

import { forwardRef } from "react";

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accent edge glow. */
  accent?: "cyan" | "neon" | "gold";
}

const ACCENT_SHADOW = {
  cyan: "shadow-[0_0_40px_-12px_rgba(92,225,255,0.45),inset_0_1px_0_rgba(238,243,251,0.08)]",
  neon: "shadow-[0_0_40px_-12px_rgba(160,107,255,0.45),inset_0_1px_0_rgba(238,243,251,0.08)]",
  gold: "shadow-[0_0_40px_-12px_rgba(230,192,122,0.45),inset_0_1px_0_rgba(238,243,251,0.08)]",
};

/** Frosted holographic surface — the base of every floating UI element. */
const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  function GlassPanel({ accent = "cyan", className = "", children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={`rounded-2xl border border-frost/10 bg-midnight/40 backdrop-blur-xl ${ACCENT_SHADOW[accent]} ${className}`}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export default GlassPanel;

"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { audio } from "@/lib/audio";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  /** Magnetic pull radius multiplier. */
  strength?: number;
}

/**
 * A button that leans toward the cursor, ripples on click and glows on
 * hover. Spring physics via framer-motion; sound hook added in Phase 6.
 */
export default function MagneticButton({
  children,
  onClick,
  className = "",
  ariaLabel,
  strength = 0.35,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 16 });
  const springY = useSpring(y, { stiffness: 200, damping: 16 });
  const [ripples, setRipples] = useState<
    Array<{ id: number; x: number; y: number }>
  >([]);

  const handlePointerMove = (event: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * strength);
    y.set((event.clientY - rect.top - rect.height / 2) * strength);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handlePointerEnter = () => {
    audio.hover();
  };

  const handleClick = (event: React.MouseEvent) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const ripple = {
        id: Date.now(),
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      setRipples((prev) => [...prev.slice(-3), ripple]);
      window.setTimeout(
        () => setRipples((prev) => prev.filter((r) => r.id !== ripple.id)),
        700,
      );
    }
    audio.click();
    onClick?.();
  };

  return (
    <motion.button
      ref={ref}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className={`relative cursor-pointer overflow-hidden rounded-full border border-frost/15 bg-midnight/50 px-6 py-2.5 font-mono text-xs tracking-[0.25em] text-frost/90 uppercase backdrop-blur-md transition-[border-color,box-shadow] duration-300 hover:border-cyan/60 hover:shadow-[0_0_28px_-6px_rgba(92,225,255,0.55)] ${className}`}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="pointer-events-none absolute h-2 w-2 animate-ripple rounded-full bg-cyan/50"
          style={{ left: ripple.x, top: ripple.y }}
        />
      ))}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

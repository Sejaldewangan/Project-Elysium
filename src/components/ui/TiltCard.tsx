"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { audio } from "@/lib/audio";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * 3D-tilting card with a light reflection that tracks the cursor.
 * Used for project holo-cards and archive entries.
 */
export default function TiltCard({
  children,
  className = "",
  onClick,
  onHoverChange,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(py, [0, 1], [8, -8]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-10, 10]), {
    stiffness: 180,
    damping: 20,
  });
  const glareX = useTransform(px, [0, 1], ["20%", "80%"]);
  const glareY = useTransform(py, [0, 1], ["15%", "85%"]);

  const handlePointerMove = (event: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    onHoverChange?.(false);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        audio.hover();
        onHoverChange?.(true);
      }}
      onPointerLeave={reset}
      onClick={
        onClick &&
        (() => {
          audio.click();
          onClick();
        })
      }
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 800 }}
      whileHover={{ scale: 1.02 }}
      className={`group relative ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {children}
      {/* Cursor-tracking light reflection */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(280px circle at var(--gx) var(--gy), rgba(238,243,251,0.09), transparent 65%)`,
          // @ts-expect-error CSS custom properties via motion values
          "--gx": glareX,
          "--gy": glareY,
        }}
      />
    </motion.div>
  );
}

"use client";

import { Stats } from "@react-three/drei";

/** Development-only FPS meter — rendered inside the Canvas, dev builds only. */
export default function DevTools() {
  return <Stats showPanel={0} />;
}

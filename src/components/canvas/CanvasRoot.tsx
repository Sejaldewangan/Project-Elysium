"use client";

import dynamic from "next/dynamic";

/**
 * Client-only gateway to the WebGL layer.
 * The Scene must never render on the server — it touches window/WebGL.
 */
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function CanvasRoot() {
  return (
    <div className="fixed inset-0" aria-hidden="true">
      <Scene />
    </div>
  );
}

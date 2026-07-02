import CanvasRoot from "@/components/canvas/CanvasRoot";
import UIRoot from "@/components/dom/UIRoot";
import { SCROLL_PAGES } from "@/constants/experience";

export default function Home() {
  return (
    <main className="relative w-full">
      {/* The experience is visual; give assistive tech the story up front */}
      <h1 className="sr-only">Project Elysium</h1>
      <p className="sr-only">
        An interactive journey through a floating city above the clouds. Use
        the arrow keys or scroll to travel between six districts: Arrival,
        Technology, Projects, Laboratory, Archive and Contact. Press M to
        toggle sound, Escape to close panels.
      </p>

      <CanvasRoot />

      {/* Scroll runway — Lenis normalizes this into camera-path progress */}
      <div style={{ height: `${SCROLL_PAGES * 100}vh` }} aria-hidden="true" />

      <UIRoot />
    </main>
  );
}

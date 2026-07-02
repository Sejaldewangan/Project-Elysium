import type { QualityTier } from "@/types";

/**
 * Resolve a rendering tier from device signals — runs once on the client
 * before the Canvas mounts. Cheap heuristics only; the AdaptiveQuality
 * system (Phase 8) can downgrade further at runtime if FPS drops.
 */
export function detectQualityTier(): QualityTier {
  if (typeof window === "undefined") return "balanced";

  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && window.innerWidth < 1100);

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;

  // A blocklisted / software renderer means WebGL is running on the CPU.
  const gpu = getGpuRenderer();
  const softwareGpu = /swiftshader|software|llvmpipe/i.test(gpu);

  if (softwareGpu) return "performance";
  if (isMobile) return memory >= 6 && cores >= 8 ? "balanced" : "performance";
  if (cores <= 4 || memory <= 4) return "balanced";
  return "cinematic";
}

function getGpuRenderer(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return "none";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info
      ? (gl.getParameter(info.UNMASKED_RENDERER_WEBGL) as string)
      : (gl.getParameter(gl.RENDERER) as string);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return renderer ?? "unknown";
  } catch {
    return "unknown";
  }
}

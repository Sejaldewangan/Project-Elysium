/**
 * Single source of truth for the Elysium color system.
 * Mirrors the CSS tokens in globals.css — keep both in sync.
 */
export const PALETTE = {
  void: "#04060f",
  midnight: "#0a1128",
  deep: "#101b3c",
  cyan: "#5ce1ff",
  cyanDim: "#2e8fb0",
  neon: "#a06bff",
  gold: "#e6c07a",
  frost: "#eef3fb",
  frostDim: "#9fb0c9",
} as const;

export type PaletteKey = keyof typeof PALETTE;

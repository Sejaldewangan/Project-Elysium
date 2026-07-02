import { NOISE_GLSL } from "./includes/noise";

/**
 * Holographic billboard — procedural glyph grid with scanlines,
 * rolling refresh bands, and occasional glitch displacement.
 */
export const hologramVertexShader = /* glsl */ `
varying vec2 vUv;
uniform float uTime;

${NOISE_GLSL}

void main() {
  vUv = uv;
  vec3 pos = position;
  // Glitch: rare horizontal shear on random rows
  float glitchGate = step(0.985, hash11(floor(uTime * 3.0)));
  float row = floor(uv.y * 24.0);
  pos.x += glitchGate * (hash11(row + floor(uTime * 7.0)) - 0.5) * 0.35;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

export const hologramFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform float uIntensity;

varying vec2 vUv;

${NOISE_GLSL}

void main() {
  // Procedural glyph blocks — a living data mosaic
  vec2 grid = vec2(10.0, 16.0);
  vec2 cell = floor(vUv * grid);
  float cellSeed = hash21(cell);
  float flicker = step(0.35, hash21(cell + floor(uTime * (1.0 + cellSeed * 3.0))));

  // Inner cell shape: bars of varying width
  vec2 f = fract(vUv * grid);
  float bar = step(f.y, 0.55) * step(0.12, f.x) * step(f.x, 0.4 + cellSeed * 0.5);

  float glyphs = flicker * bar;

  // Scanlines + rolling refresh band
  float scan = 0.75 + 0.25 * sin(vUv.y * 320.0 + uTime * 8.0);
  float band = smoothstep(0.0, 0.25, fract(vUv.y - uTime * 0.14)) *
               (1.0 - smoothstep(0.25, 0.5, fract(vUv.y - uTime * 0.14)));

  // Frame border
  vec2 border = step(vec2(0.02), vUv) * step(vUv, vec2(0.98));
  float frame = 1.0 - border.x * border.y;

  float brightness = glyphs * 0.85 + band * 0.25 + frame * 0.9;
  brightness *= scan;

  // Edge fade for that projected-light softness
  float fade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x) *
               smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);

  float alpha = brightness * fade * uIntensity;
  gl_FragColor = vec4(uColor * alpha, alpha * 0.85);
}
`;

import { NOISE_GLSL } from "./includes/noise";

/**
 * Project tower — a monolith of dark glass wrapped in living light.
 * uActivation (0..1) is the hover channel: data rings accelerate, the
 * fresnel edge ignites and the interior floods with the accent color.
 */
export const holoTowerVertexShader = /* glsl */ `
uniform float uTime;
uniform float uActivation;

varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vLocalPos;
varying vec2 vUv;

void main() {
  vUv = uv;
  vLocalPos = position;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);

  gl_Position = projectionMatrix * mvPosition;
}
`;

export const holoTowerFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uActivation;
uniform vec3 uAccent;
uniform vec3 uBodyColor;

varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vLocalPos;
varying vec2 vUv;

${NOISE_GLSL}

void main() {
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 2.0);

  // Data rings climbing the shaft — faster and brighter when active
  float speed = 0.06 + uActivation * 0.35;
  float rings = fract(vUv.y * 9.0 - uTime * speed * 4.0);
  rings = smoothstep(0.9, 1.0, rings) * (0.25 + uActivation * 1.1);

  // Interior energy haze
  float haze = fbm2(vec3(vLocalPos.xz * 0.8, uTime * 0.15 + vLocalPos.y * 0.2));
  haze = (haze * 0.5 + 0.5) * uActivation * 0.35;

  // Vertical charge line on activation
  float seam = smoothstep(0.02, 0.0, abs(fract(vUv.x * 6.0) - 0.5) - 0.02) * uActivation * 0.6;

  vec3 col = uBodyColor;
  col += uAccent * fresnel * (0.45 + uActivation * 1.6);
  col += uAccent * rings;
  col += uAccent * haze;
  col += uAccent * seam;

  // Glassy translucence: edges solid, faces slightly see-through
  float alpha = 0.82 + fresnel * 0.18;

  gl_FragColor = vec4(col, alpha);
}
`;

import { NOISE_GLSL } from "./includes/noise";

/**
 * Procedural sky dome — rendered on the inside of a large sphere.
 * Vertical gradient, horizon glow, drifting nebula, and a slow
 * day/night hue cycle driven by uCycle (0..1 over several minutes).
 */
export const skyVertexShader = /* glsl */ `
varying vec3 vWorldDirection;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldDirection = normalize(worldPosition.xyz);
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  // Pin the dome to the far plane so it never clips geometry
  gl_Position.z = gl_Position.w * 0.99999;
}
`;

export const skyFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uCycle;
uniform vec3 uZenithColor;
uniform vec3 uHorizonColor;
uniform vec3 uGlowColor;
uniform vec3 uNebulaColor;
uniform float uStormFlash;

varying vec3 vWorldDirection;

${NOISE_GLSL}

void main() {
  vec3 dir = normalize(vWorldDirection);
  float h = dir.y;

  // Base vertical gradient: horizon -> zenith
  float zenithMix = smoothstep(-0.08, 0.65, h);
  vec3 col = mix(uHorizonColor, uZenithColor, zenithMix);

  // Cold moon glow rising and setting with the cycle
  float moonPhase = uCycle * 6.28318530718;
  vec3 moonDir = normalize(vec3(cos(moonPhase) * 0.8, 0.35 + sin(moonPhase) * 0.25, -0.6));
  float moon = pow(max(dot(dir, moonDir), 0.0), 240.0);
  float moonHalo = pow(max(dot(dir, moonDir), 0.0), 8.0);
  col += uGlowColor * (moon * 2.2 + moonHalo * 0.16);

  // Horizon energy band — the city's light bleeding into the sky
  float band = exp(-abs(h + 0.02) * 14.0);
  col += uGlowColor * band * 0.22;

  // Slow drifting nebula, stronger toward the zenith
  float neb = fbm(dir * 3.0 + vec3(uTime * 0.008, 0.0, uTime * 0.005));
  neb = smoothstep(0.1, 0.8, neb);
  col += uNebulaColor * neb * 0.14 * smoothstep(0.0, 0.5, h);

  // Occasional storm flash lights the whole dome
  col += vec3(0.65, 0.75, 1.0) * uStormFlash * band * 2.0;

  gl_FragColor = vec4(col, 1.0);
}
`;

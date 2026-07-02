import { NOISE_GLSL } from "./includes/noise";

/**
 * Instanced volumetric-look cloud billboards.
 * Each instance is a camera-facing quad; the fragment shader carves a soft
 * cloud shape out of fbm noise. Instances drift with the wind uniform.
 */
export const cloudVertexShader = /* glsl */ `
attribute float aScale;
attribute float aSeed;
attribute float aDrift;

uniform float uTime;
uniform float uWind;

varying vec2 vUv;
varying float vSeed;
varying float vFade;

void main() {
  vUv = uv;
  vSeed = aSeed;

  // Instance origin from the instance matrix
  vec4 origin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

  // Wind drift — wrap around a 240-unit corridor so clouds recycle
  float drift = mod(origin.x + uTime * uWind * aDrift + 120.0, 240.0) - 120.0;
  origin.x = drift;

  // Billboard: expand the quad in view space
  vec4 viewOrigin = viewMatrix * vec4(origin.xyz, 1.0);
  viewOrigin.xy += position.xy * aScale;

  // Fade clouds near the wrap seam so recycling is invisible
  vFade = smoothstep(120.0, 100.0, abs(drift));

  gl_Position = projectionMatrix * viewOrigin;
}
`;

export const cloudFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uShadowColor;
uniform float uOpacity;

varying vec2 vUv;
varying float vSeed;
varying float vFade;

${NOISE_GLSL}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float radial = 1.0 - dot(p, p);
  if (radial <= 0.0) discard;

  // Carve the puff from animated fbm, unique per instance
  float n = fbm(vec3(vUv * 3.0 + vSeed * 17.0, uTime * 0.03 + vSeed));
  float density = smoothstep(0.05, 0.75, radial * (0.65 + n * 0.55));

  // Cheap self-shading: darker toward the bottom of the quad
  vec3 col = mix(uShadowColor, uColor, smoothstep(-0.2, 0.9, vUv.y + n * 0.3));

  float alpha = density * uOpacity * vFade;
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(col, alpha);
}
`;

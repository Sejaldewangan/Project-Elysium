import { NOISE_GLSL } from "./includes/noise";

/**
 * The AI Core — a molten sphere of thought. Vertex displacement breathes,
 * fresnel rim burns cyan, interior churns with noise.
 * uAwakening (0..1) drives the intro: the core assembles from nothing.
 */
export const coreVertexShader = /* glsl */ `
uniform float uTime;
uniform float uAwakening;

varying vec3 vNormal;
varying vec3 vViewDir;
varying float vDisplacement;

${NOISE_GLSL}

void main() {
  float n = snoise(normal * 2.2 + vec3(0.0, uTime * 0.35, 0.0));
  // Breathing displacement, wilder while the core is still assembling
  float turbulence = mix(1.8, 0.35, uAwakening);
  float disp = n * 0.12 * turbulence + sin(uTime * 1.2) * 0.02;
  vDisplacement = n;

  vec3 pos = position + normal * disp;
  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vec4 mvPosition = viewMatrix * worldPos;

  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);

  gl_Position = projectionMatrix * mvPosition;
}
`;

export const coreFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uAwakening;
uniform vec3 uColor;
uniform vec3 uDeepColor;

varying vec3 vNormal;
varying vec3 vViewDir;
varying float vDisplacement;

${NOISE_GLSL}

void main() {
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 2.4);

  // Interior churn
  float churn = fbm2(vec3(vNormal.xy * 3.0, uTime * 0.25));
  vec3 interior = mix(uDeepColor, uColor, churn * 0.5 + vDisplacement * 0.5 + 0.25);

  // Rim burns brightest — bloom lifts it into a halo
  vec3 col = interior * 0.55 + uColor * fresnel * 2.6;

  // Heartbeat pulse
  float pulse = 0.85 + 0.15 * sin(uTime * 2.1);
  col *= pulse * (0.25 + uAwakening * 0.75);

  gl_FragColor = vec4(col, 1.0);
}
`;

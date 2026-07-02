import { NOISE_GLSL } from "./includes/noise";

/**
 * Flowing plasma — used by the energy rivers below the city and,
 * at lower intensity, by the sky bridges. Additive, pulses travel
 * along the tube's length (uv.x).
 */
export const energyVertexShader = /* glsl */ `
varying vec2 vUv;
uniform float uTime;

${NOISE_GLSL}

void main() {
  vUv = uv;
  vec3 pos = position;
  // Subtle writhing so the stream feels liquid
  float wobble = snoise(vec3(uv.x * 6.0, uTime * 0.3, 2.0));
  pos += normal * wobble * 0.25;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

export const energyFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uHotColor;
uniform float uIntensity;
uniform float uFlowSpeed;

varying vec2 vUv;

${NOISE_GLSL}

void main() {
  // Base flow: noise scrolling along the tube
  float flow = fbm(vec3(vUv.x * 8.0 - uTime * uFlowSpeed, vUv.y * 3.0, uTime * 0.1));
  flow = smoothstep(-0.4, 0.8, flow);

  // Bright pulses racing down the stream
  float pulse = fract(vUv.x * 2.0 - uTime * uFlowSpeed * 0.35);
  pulse = smoothstep(0.85, 1.0, pulse);

  // Hot core along the tube's circumference center
  float core = 1.0 - abs(vUv.y - 0.5) * 2.0;
  core = pow(core, 2.2);

  vec3 col = mix(uColor, uHotColor, pulse * 0.9 + flow * 0.25);
  float alpha = (flow * 0.55 + pulse * 0.9) * core * uIntensity;

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

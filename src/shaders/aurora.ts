import { NOISE_GLSL } from "./includes/noise";

/**
 * Aurora curtain — a tall translucent ribbon far behind the city.
 * Additive, animated by fbm; alpha falls off toward top and bottom.
 */
export const auroraVertexShader = /* glsl */ `
varying vec2 vUv;
uniform float uTime;

${NOISE_GLSL}

void main() {
  vUv = uv;
  vec3 pos = position;
  // Gentle horizontal sway so the curtain never hangs still
  pos.x += snoise(vec3(position.y * 0.02, uTime * 0.05, 1.7)) * 6.0;
  pos.z += snoise(vec3(position.x * 0.015, uTime * 0.04, 4.2)) * 4.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

export const auroraFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColorA; // cyan-green base
uniform vec3 uColorB; // purple crown
uniform float uIntensity;

varying vec2 vUv;

${NOISE_GLSL}

void main() {
  // Vertical rays: high-frequency noise stretched along Y
  float rays = fbm(vec3(vUv.x * 9.0, vUv.y * 1.5 - uTime * 0.06, uTime * 0.02));
  rays = smoothstep(-0.2, 0.9, rays);

  // Curtain envelope — bright base fading upward
  float envelope = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
  float edgeFade = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));

  vec3 col = mix(uColorA, uColorB, smoothstep(0.1, 0.8, vUv.y));
  float alpha = rays * envelope * edgeFade * uIntensity;

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

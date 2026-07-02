import { NOISE_GLSL } from "./includes/noise";

/**
 * Entry portal — a swirling aperture of light that dilates on the face
 * of a project tower when the camera commits to entering.
 * uOpen: 0 closed, 1 fully dilated.
 */
export const portalVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const portalFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uOpen;
uniform vec3 uColor;

varying vec2 vUv;

${NOISE_GLSL}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float radius = length(p);
  float angle = atan(p.y, p.x);

  // Swirl: noise sampled along a rotating spiral
  float swirl = fbm(vec3(
    cos(angle + uTime * 0.8 + radius * 4.0) * radius * 3.0,
    sin(angle + uTime * 0.8 + radius * 4.0) * radius * 3.0,
    uTime * 0.25
  ));
  swirl = swirl * 0.5 + 0.5;

  // Aperture: bright rim at the dilation radius, dark void inside
  float aperture = uOpen * 0.85;
  float rim = smoothstep(0.1, 0.0, abs(radius - aperture));
  float disk = smoothstep(aperture, aperture - 0.35, radius) * swirl * 0.7;
  float outerFade = 1.0 - smoothstep(0.85, 1.0, radius);

  float energy = (rim * 1.6 + disk) * outerFade * uOpen;

  vec3 col = uColor * energy + vec3(1.0) * rim * uOpen * 0.5;
  gl_FragColor = vec4(col, energy);
}
`;

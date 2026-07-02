import { NOISE_GLSL } from "./includes/noise";

/**
 * Ambient particle field — dust, fireflies and sparkles in one draw call.
 * aType selects behavior; particles drift on wind and are repelled by the
 * cursor (uPointer is the pointer ray projected into the mid-field plane).
 */
export const particleVertexShader = /* glsl */ `
attribute float aType;   // 0 dust, 1 firefly, 2 sparkle
attribute float aSeed;

uniform float uTime;
uniform vec3 uPointer;
uniform float uWind;
uniform float uPixelRatio;

varying float vType;
varying float vSeed;
varying float vTwinkle;

${NOISE_GLSL}

void main() {
  vType = aType;
  vSeed = aSeed;

  vec3 pos = position;

  // Wind drift + individual wander
  float t = uTime * (0.4 + aSeed * 0.6);
  pos.x += uTime * uWind * (0.3 + aSeed * 0.7);
  pos.x = mod(pos.x + 110.0, 220.0) - 110.0;
  pos.y += sin(t + aSeed * 6.28) * (0.6 + aType * 0.5);
  pos.z += cos(t * 0.7 + aSeed * 6.28) * 0.6;

  // Cursor repulsion — particles part around the pointer
  vec3 toPointer = pos - uPointer;
  float dist = length(toPointer);
  float push = smoothstep(9.0, 0.0, dist);
  pos += normalize(toPointer + 0.0001) * push * 2.4;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

  float twinkleSpeed = mix(1.0, 6.0, step(1.5, aType));
  vTwinkle = 0.55 + 0.45 * sin(uTime * twinkleSpeed + aSeed * 40.0);

  float baseSize = mix(1.6, 3.4, step(0.5, aType));
  baseSize = mix(baseSize, 2.2, step(1.5, aType));
  gl_PointSize = baseSize * uPixelRatio * (34.0 / -mvPosition.z) * (0.6 + aSeed * 0.8);

  gl_Position = projectionMatrix * mvPosition;
}
`;

export const particleFragmentShader = /* glsl */ `
uniform vec3 uDustColor;
uniform vec3 uFireflyColor;
uniform vec3 uSparkleColor;

varying float vType;
varying float vSeed;
varying float vTwinkle;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;

  float glow = pow(1.0 - d, 2.0);

  vec3 col = uDustColor;
  col = mix(col, uFireflyColor, step(0.5, vType));
  col = mix(col, uSparkleColor, step(1.5, vType));

  float alpha = glow * vTwinkle * mix(0.35, 0.9, step(0.5, vType));
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

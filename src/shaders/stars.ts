/**
 * Starfield points + meteor streaks.
 * Stars twinkle individually; meteors are long-period streaks that
 * re-fire on a per-particle timer.
 */
export const starVertexShader = /* glsl */ `
attribute float aSeed;
attribute float aTint; // 0 white, 1 cyan, 2 gold

uniform float uTime;
uniform float uPixelRatio;

varying float vTwinkle;
varying float vTint;

void main() {
  vTint = aTint;
  vTwinkle = 0.5 + 0.5 * sin(uTime * (0.6 + aSeed * 2.4) + aSeed * 80.0);

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = (1.2 + aSeed * 2.4) * uPixelRatio;
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const starFragmentShader = /* glsl */ `
varying float vTwinkle;
varying float vTint;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;

  float glow = pow(1.0 - d, 3.0);

  vec3 col = vec3(0.93, 0.96, 1.0);
  col = mix(col, vec3(0.36, 0.88, 1.0), step(0.5, vTint) * 0.7);
  col = mix(col, vec3(1.0, 0.85, 0.55), step(1.5, vTint) * 0.7);

  float alpha = glow * (0.35 + vTwinkle * 0.65);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

export const meteorVertexShader = /* glsl */ `
attribute float aSeed;
attribute vec3 aDirection;

uniform float uTime;
uniform float uPixelRatio;

varying float vLife;

void main() {
  // Each meteor re-fires every "period" seconds, travels for 1.6s
  float period = 14.0 + aSeed * 26.0;
  float local = mod(uTime + aSeed * period, period);
  float life = clamp(local / 1.6, 0.0, 1.0);
  vLife = life;

  vec3 pos = position + aDirection * life * 140.0;
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

  gl_PointSize = (3.0 - life * 2.2) * uPixelRatio * 2.0;
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const meteorFragmentShader = /* glsl */ `
varying float vLife;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;

  float glow = pow(1.0 - d, 2.0);
  // Bright at launch, fading out over the streak's life; hidden when parked
  float alpha = glow * (1.0 - vLife) * step(0.001, vLife) * step(vLife, 0.999);

  vec3 col = vec3(0.85, 0.95, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

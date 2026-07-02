/**
 * Instanced tower shader — procedural window grids on dark monoliths.
 * Per-instance attributes carry accent color, window density and a hover
 * "activation" channel (project towers light up under the cursor).
 */
export const buildingVertexShader = /* glsl */ `
attribute vec3 aAccent;
attribute float aSeed;
attribute float aActivation;
attribute vec2 aWindows; // window grid (cols, rows), scaled to instance dims

varying vec3 vAccent;
varying float vSeed;
varying float vActivation;
varying vec2 vFace;      // uv-like coords on the visible face
varying vec3 vLocalPos;  // in box space (unit cube before instance scale)
varying vec3 vNormal;
varying vec2 vWindows;

void main() {
  vAccent = aAccent;
  vSeed = aSeed;
  vActivation = aActivation;
  vWindows = aWindows;
  vLocalPos = position;
  vNormal = normalize(mat3(instanceMatrix) * normal);

  // Which face are we on? Pick planar coords for the window grid
  vec3 an = abs(normal);
  if (an.x > 0.5)      vFace = position.zy + 0.5;
  else if (an.z > 0.5) vFace = position.xy + 0.5;
  else                 vFace = position.xz + 0.5;

  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}
`;

export const buildingFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uBodyColor;
uniform float uEmissiveBoost;

varying vec3 vAccent;
varying float vSeed;
varying float vActivation;
varying vec2 vFace;
varying vec3 vLocalPos;
varying vec3 vNormal;
varying vec2 vWindows;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  // Roof and floor stay dark
  float isSide = step(abs(vNormal.y), 0.5);

  // Window grid — density follows the building's real proportions
  vec2 grid = vWindows;
  vec2 cell = floor(vFace * grid);
  vec2 f = fract(vFace * grid);

  // Window pane inside each cell
  float pane = step(0.18, f.x) * step(f.x, 0.82) * step(0.25, f.y) * step(f.y, 0.75);

  // Which windows are lit — slow flicker as citizens move
  float litSeed = hash21(cell + vSeed * 91.7);
  float lit = step(0.55, litSeed + 0.08 * sin(uTime * 0.4 + litSeed * 40.0));

  // Activation floods every window and adds a rising scan
  float scan = smoothstep(0.0, 0.15, fract(vLocalPos.y + 0.5 - uTime * 0.35)) *
               (1.0 - smoothstep(0.15, 0.3, fract(vLocalPos.y + 0.5 - uTime * 0.35)));
  float windows = pane * max(lit, vActivation) * isSide;

  vec3 emissive = vAccent * windows * (0.65 + vActivation * 1.6);
  emissive += vAccent * scan * vActivation * 1.2 * isSide;

  // Rim of trim light along the roof edge
  float roofTrim = smoothstep(0.46, 0.5, vLocalPos.y) * isSide;
  emissive += vAccent * roofTrim * 0.9;

  vec3 col = uBodyColor + emissive * uEmissiveBoost;
  gl_FragColor = vec4(col, 1.0);
}
`;

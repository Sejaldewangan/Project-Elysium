import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "next-env.d.ts"],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // The 3D layer mutates three.js scene-graph objects inside useFrame —
    // that is the render loop's contract, not a React state violation.
    files: ["src/components/canvas/**", "src/scenes/**", "src/shaders/**"],
    rules: {
      "react-hooks/immutability": "off",
    },
  },
];

export default eslintConfig;

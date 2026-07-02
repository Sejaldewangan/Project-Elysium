import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // three's examples/jsm modules ship untranspiled ESM
  transpilePackages: ["three"],
};

export default nextConfig;

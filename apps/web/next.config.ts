import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  transpilePackages: [
    "@quant-ai/shared-types",
    "@quant-ai/config-defaults",
    "@quant-ai/ui",
  ],
  outputFileTracingRoot: path.resolve(currentDir, "../.."),
  reactStrictMode: true,
};

export default nextConfig;

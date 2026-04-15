import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    root: path.join(__dirname),
    resolveAlias: {
      // Polyfill Node built-ins that @xenova/transformers references but
      // doesn't actually invoke in browser environments
      fs: { browser: "@/lib/empty-module" },
      path: { browser: "@/lib/empty-module" },
      os: { browser: "@/lib/empty-module" },
      crypto: { browser: "@/lib/empty-module" },
    },
  },
};

export default nextConfig;

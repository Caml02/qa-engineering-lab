import type { NextConfig } from "next";

/**
 * The site is a static export so it can be hosted on GitHub Pages for $0.
 * NEXT_PUBLIC_BASE_PATH is set only by the Pages workflow (e.g. "/qa-engineering-lab").
 * Cache Components and Partial Prefetching are not supported with `output: "export"`,
 * see docs/adr/0002-static-first.md.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // The results schema is shared as TypeScript source from packages/results.
  transpilePackages: ["@qa-lab/results"],
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

// KLOSET is a client-side prototype: every screen renders from the browser store,
// so server caching features are intentionally left off.
const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

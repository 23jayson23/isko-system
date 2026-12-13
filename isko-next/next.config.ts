import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Requirement documents are uploaded through Server Actions.
    serverActions: { bodySizeLimit: "40mb" },
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;

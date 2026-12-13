import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Requirement documents are uploaded through Server Actions.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  // The schema is read at run time, so it has to ship with the server functions.
  outputFileTracingIncludes: { "/**": ["./src/lib/schema.sql"] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/responden", destination: "/admin/responden", permanent: false },
      { source: "/alternatif", destination: "/admin/alternatif", permanent: false },
      { source: "/ahp", destination: "/admin/responden", permanent: false },
      { source: "/saw", destination: "/admin/responden", permanent: false },
      { source: "/evaluasi", destination: "/admin/responden", permanent: false },
      { source: "/geometric-mean", destination: "/admin/responden", permanent: false },
    ];
  },
};

export default nextConfig;

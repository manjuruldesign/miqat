import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first, WebP fallback; every image is served at high quality.
    formats: ["image/avif", "image/webp"],
    qualities: [90],
    minimumCacheTTL: 2678400,
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1536, 1920],
    remotePatterns: [{ protocol: "https", hostname: "lrqlktevdtlmdnrkynkh.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  compress: true,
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

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site — `npm run build` emits plain HTML/CSS/JS into `out/`.
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  trailingSlash: true,
  // Unsplash URLs are resized on Unsplash's CDN via a custom loader,
  // because the default Next.js image optimizer needs a server.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/unsplash-loader.ts",
  },
  // Note: `cacheComponents` / `partialPrefetching` are intentionally off —
  // Partial Prerendering cannot run in static export mode.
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

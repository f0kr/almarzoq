import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // HarfBuzz's WebAssembly build finds its .wasm via import.meta.url; loading
  // the package from node_modules (instead of bundling it) keeps that path
  // valid, and the include ships the .wasm with the story-card function.
  serverExternalPackages: ["harfbuzzjs"],
  outputFileTracingIncludes: {
    "/api/og/journal/[slug]": ["./node_modules/harfbuzzjs/dist/harfbuzz.wasm", "./assets/fonts/**", "./public/logo-symbol.png"],
  },
  devIndicators: {
  position: "bottom-right",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
      },
      {
        protocol: "https",
        hostname: "lf9h2aefut.ufs.sh",
      },
      {
        protocol: "https",
        hostname: "24c595zabd.ufs.sh",
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com"
      }
    ]
  },
};

export default nextConfig;

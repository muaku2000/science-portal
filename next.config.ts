import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Standard Next.js App Router SSR config for AWS Amplify */
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;

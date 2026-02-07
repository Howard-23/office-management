import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel supports Next.js Image Optimization
  images: {
    unoptimized: false,
  },
  
  // Ensure trailing slashes for better compatibility
  trailingSlash: false,
};

export default nextConfig;

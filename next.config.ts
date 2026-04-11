import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/claude1',
  images: { unoptimized: true },
};

export default nextConfig;

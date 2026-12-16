import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      bodySizeLimit: '25mb'
    },
    turbopackAdditionalRoots: {
      shared_repo: { path: 'C:\\Users\\scara\\Downloads\\Devin Test' }
    }
  }
};

export default nextConfig;

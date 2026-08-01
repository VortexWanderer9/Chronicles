/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@chronicles/shared-types', '@chronicles/data'],
  experimental: {
    optimizePackageImports: ['@xyflow/react', 'framer-motion'],
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'coresg-normal.trae.ai' },
    ],
  },
};

module.exports = nextConfig;

import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["188.213.129.234", "127.0.0.1", "lauzanimo.ch"],
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "192.168.4.233:3000", "lauzanimo.ch:8443"],
      // Images go through Server Actions (1 MB by default)
      bodySizeLimit: '12mb',
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/uploads/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/uploads/:path*',
        destination: 'http://backend:8000/uploads/:path*', 
      },
    ];
  },
};

export default withNextIntl(nextConfig);
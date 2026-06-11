import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // next được hoist lên workspace root bởi npm workspaces
  turbopack: {
    root: path.resolve(__dirname, "../.."),
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'www.tieuam.com' },
      { protocol: 'https', hostname: 'tieuam.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'remak.vn' },
      { protocol: 'https', hostname: '**.remak.vn' },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '4000',
        pathname: '/uploads/**',
      },
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' }
    ],
    qualities: [25, 50, 75, 90, 100],
  },
  async rewrites() {
    // API_URL có thể là "http://localhost:4000/api" hoặc "http://localhost:4000"
    const base = (process.env.API_URL || 'http://localhost:4000/api').replace(/\/api$/, '');
    return [
      {
        source: '/api/:path*',
        destination: `${base}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

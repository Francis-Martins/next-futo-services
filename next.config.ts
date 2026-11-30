import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Cloudinary-hosted provider photos
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
};

export default nextConfig;

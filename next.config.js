const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
  // Explicitly set the workspace root to current directory to fix multiple lockfiles warning
  outputFileTracingRoot: path.join(__dirname),

  // 2025 Production optimizations
  compress: true,
  poweredByHeader: false,

  images: {
    // Future-proof for Next.js 16 - explicitly define allowed quality values
    qualities: [75],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.discordapp.com',
        port: '',
        pathname: '/avatars/**',
      },
    ],
  },
}

module.exports = nextConfig
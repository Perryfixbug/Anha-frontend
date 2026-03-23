// @ts-nocheck
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

require('dotenv').config()

/**
 * @type {import('next').NextConfig}
 **/
const nextConfig = {
  env: {
    BASE_URL: process.env.BASE_URL,
  },
  // THÊM ĐOẠN CẤU HÌNH ẢNH NÀY:
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**', // Cho phép tất cả các đường dẫn từ Cloudinary
      },
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
        port: '',
        pathname: '/**', // Cho phép tất cả các đường dẫn từ Pinterest
      }, 
      {
        protocol: 'https',
        hostname: 'images.unsplash.com'
      }
    ],
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ['@svgr/webpack'],
    })

    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, 'src/'),
    }

    return config
  },
}

module.exports = withBundleAnalyzer(nextConfig)

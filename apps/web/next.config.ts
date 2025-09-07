import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 启用standalone模式，用于Docker部署
  output: 'standalone',
  
  // 配置环境变量
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
  },
  
  // 优化配置
  experimental: {
    // 启用turbopack（开发时）
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
};

export default nextConfig;

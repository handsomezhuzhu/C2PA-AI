import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // 静态导出配置，用于部署到阿里云 ESA Pages
  output: 'export',
  
  // 禁用图片优化（静态导出不支持）
  images: {
    unoptimized: true,
  },
  
  // 可选：如果部署到子路径，取消注释并修改
  // basePath: '/your-sub-path',
  
  // 确保尾部斜杠一致性
  trailingSlash: true,
}

export default nextConfig

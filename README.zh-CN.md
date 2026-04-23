# AI 图片检测器 (C2PA-AI)

基于 Content Authenticity Initiative 开源项目构建，这是一个纯前端的 AI 生成图片检测工具，支持 C2PA 标准和隐写水印验证。

## 🌟 功能特性

- **C2PA 数字签名验证** - 检测并验证 C2PA/Content Credentials 数字签名
- **多厂商支持** - 识别来自 OpenAI、Adobe、Google、Microsoft 等厂商的 AI 生成标记
- **纯前端处理** - 所有验证在浏览器本地完成，文件不上传到任何服务器
- **拖放上传** - 支持拖拽上传或点击选择图片/视频文件
- **快速粘贴** - 支持 Ctrl+V 快速粘贴剪贴板中的图片进行检测
- **黑白主题切换** - 支持浅色/深色/跟随系统三种主题模式
- **多语言支持** - 支持中文和英文切换
- **详细验证结果** - 显示 AI 生成标记、签名机构、签名时间等详细信息

## ⚠️ 重要声明

- 本工具仅能检测包含 C2PA 数字签名或特定水印的图片
- **未检测到标记不代表图片不是 AI 生成的** ——许多 AI 工具（如 Midjourney、本地 Stable Diffusion）不添加任何可检测标记
- 标记可能已被移除或篡改
- 请结合其他方法进行综合判断

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm / pnpm / yarn

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 打开浏览器访问
# http://localhost:3000
```

### 生产构建

```bash
# 构建项目（静态导出）
npm run build

# 启动生产服务器
npm run start
```

## 📦 部署

### Vercel 部署（推荐）

1. Fork 本仓库
2. 在 [Vercel](https://vercel.com) 创建新项目
3. 连接 GitHub 仓库
4. 点击部署

### 阿里云 ESA Pages 部署

1. 在 ESA Pages 控制台创建项目
2. 连接 GitHub 仓库
3. 配置以下参数：
   - **生产分支**: `main`
   - **安装命令**: `npm install`
   - **构建命令**: `npm run build`
   - **根目录**: `/`
   - **静态资源目录**: `out`
   - **函数文件路径**: 留空

## 🛠️ 技术栈

- **框架**: [Next.js 16](https://nextjs.org) - React 全栈框架
- **UI 组件**: [shadcn/ui](https://ui.shadcn.com) - 高质量 React 组件库
- **样式**: [Tailwind CSS](https://tailwindcss.com) - 实用优先的 CSS 框架
- **C2PA 验证**: [@contentauth/c2pa-web](https://github.com/contentauth/c2pa-web) - 官方 JavaScript SDK
- **主题管理**: [next-themes](https://github.com/pacocoursey/next-themes)
- **图标**: [Lucide React](https://lucide.dev)

## 📋 支持的 AI 厂商

### ✅ 可检测（支持 C2PA）

- OpenAI（DALL-E 3、ChatGPT、Sora）
- Adobe Firefly
- Google Imagen
- Microsoft Designer
- Stability AI

### ❌ 不可检测（不支持 C2PA）

- Midjourney
- Stable Diffusion（本地）
- DreamStudio
- 其他未集成 C2PA 的工具

## 🔍 使用方法

1. **上传图片**
   - 点击上传区域或拖拽图片
   - 支持 JPG、PNG、WebP 等常见格式

2. **快速粘贴**
   - 复制图片到剪贴板
   - 在任何位置按 Ctrl+V（Windows）或 Cmd+V（Mac）

3. **查看结果**
   - 检测成功会显示 AI 生成标记和签名详情
   - 未检测到标记时会显示警告信息

4. **验证另一张**
   - 点击"验证另一张图片"按钮重新开始

## 📚 官方参考资源

- [C2PA 官网](https://c2pa.org)
- [Content Credentials](https://contentcredentials.org)
- [contentauth/c2pa-web](https://github.com/contentauth/c2pa-web) - 官方 JS SDK
- [contentauth/verify-site](https://github.com/contentauth/verify-site) - 官方验证站点
- [contentauth/c2pa-conformance-tool](https://github.com/contentauth/c2pa-conformance-tool) - 官方验证工具

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🔗 相关项目

- [v0 - AI-powered UI generation](https://v0.app)
- [Next.js](https://nextjs.org)
- [Content Authenticity Initiative](https://c2pa.org)

---

**基于 Content Authenticity Initiative 开源项目构建** | C2PA 标准 • 纯前端 • 隐私友好

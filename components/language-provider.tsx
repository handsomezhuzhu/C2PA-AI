"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Language = "zh" | "en";

interface Translations {
  [key: string]: string;
}

const zhTranslations: Translations = {
  "app.title": "AI 图片检测器",
  "app.subtitle": "C2PA / Content Credentials 验证工具",
  "app.disclaimer.title": "辅助验证工具声明",
  "app.disclaimer.text1":
    "本工具仅能检测包含 C2PA 数字签名或特定水印的图片。",
  "app.disclaimer.highlight":
    "未检测到标记不代表图片不是 AI 生成的",
  "app.disclaimer.text2":
    "——许多 AI 工具（如 Midjourney、本地 Stable Diffusion 等）不添加任何可检测标记，或标记可能已被移除。所有处理均在您的浏览器本地完成，文件不会上传到任何服务器。",
  "tab.verify": "验证图片",
  "tab.info": "支持的技术",
  "upload.loading": "正在加载 C2PA 验证引擎...",
  "upload.analyzing": "正在分析文件中的 C2PA 数据...",
  "upload.dragDrop": "拖放图片或视频到这里",
  "upload.release": "释放以上传文件",
  "upload.clickSelect": "或点击选择文件",
  "upload.paste": "支持 Ctrl+V 粘贴图片",
  "upload.formats": "支持 JPEG, PNG, WebP, GIF, TIFF, AVIF, MP4, MOV",
  "upload.maxSize": "最大 50MB",
  "upload.preview": "预览",
  "error.title": "验证出错",
  "error.unsupportedFormat":
    "不支持的文件格式。请上传 JPEG、PNG、WebP、GIF、TIFF、AVIF 图片或 MP4、MOV 视频。",
  "error.fileTooLarge": "文件大小超过 50MB 限制。",
  "button.retry": "重试",
  "button.verifyAnother": "验证另一张图片",
  "result.aiDetected": "检测到 AI 生成标记",
  "result.aiDetected.desc": "此图片包含表明由 AI 生成的 C2PA 元数据",
  "result.hasCredentials": "包含 Content Credentials",
  "result.hasCredentials.desc":
    "此图片包含 C2PA 数字签名，但未明确标记为 AI 生成",
  "result.noCredentials": "未检测到 C2PA 数据",
  "result.noCredentials.desc":
    "此图片不包含 C2PA 数字签名。这不意味着图片不是 AI 生成的。",
  "result.provider": "AI 提供商",
  "result.signer": "签名机构",
  "result.signedAt": "签名时间",
  "result.assertions": "断言数量",
  "result.validationStatus": "验证状态",
  "result.valid": "有效",
  "result.invalid": "无效",
  "result.unknown": "未知",
  "footer.builtWith": "基于",
  "footer.caiLink": "Content Authenticity Initiative",
  "footer.builtWithSuffix": "开源项目构建",
  "footer.c2paStandard": "C2PA 标准",
  "footer.privacy": "纯前端 · 隐私友好",
  // Tech info
  "tech.title": "检测技术说明",
  "tech.c2pa.title": "C2PA / Content Credentials",
  "tech.c2pa.desc":
    "C2PA（Coalition for Content Provenance and Authenticity）是由 Adobe、Microsoft、BBC 等公司联合制定的开放标准，用于追踪数字内容的来源和历史。",
  "tech.c2pa.supported": "支持的厂商",
  "tech.c2pa.openai": "DALL-E 3、ChatGPT 图片、Sora 视频",
  "tech.c2pa.adobe": "Firefly 生成的所有图片",
  "tech.c2pa.google": "部分 Imagen 生成图片",
  "tech.c2pa.microsoft": "Designer、Copilot 生成图片",
  "tech.synthid.title": "Google SynthID",
  "tech.synthid.desc":
    "Google 的专有隐形水印技术，嵌入在 Imagen 和 Gemini 生成的图片中。目前只能通过 Google 的工具检测，本工具暂不支持。",
  "tech.limitations.title": "检测限制",
  "tech.limitations.desc": "以下情况无法通过本工具检测",
  "tech.limitations.midjourney": "Midjourney - 不添加任何元数据标记",
  "tech.limitations.sd": "本地 Stable Diffusion - 无内置水印",
  "tech.limitations.removed": "元数据已被移除的图片",
  "tech.limitations.screenshot": "屏幕截图或重新压缩的图片",
};

const enTranslations: Translations = {
  "app.title": "AI Image Detector",
  "app.subtitle": "C2PA / Content Credentials Verification Tool",
  "app.disclaimer.title": "Auxiliary Verification Tool Disclaimer",
  "app.disclaimer.text1":
    "This tool can only detect images containing C2PA digital signatures or specific watermarks. ",
  "app.disclaimer.highlight":
    "Not detecting a marker does not mean the image is not AI-generated",
  "app.disclaimer.text2":
    "—many AI tools (such as Midjourney, local Stable Diffusion, etc.) do not add any detectable markers, or markers may have been removed. All processing is done locally in your browser, and files are not uploaded to any server.",
  "tab.verify": "Verify Image",
  "tab.info": "Supported Technologies",
  "upload.loading": "Loading C2PA verification engine...",
  "upload.analyzing": "Analyzing C2PA data in file...",
  "upload.dragDrop": "Drag and drop image or video here",
  "upload.release": "Release to upload",
  "upload.clickSelect": "or click to select file",
  "upload.paste": "Supports Ctrl+V to paste image",
  "upload.formats": "Supports JPEG, PNG, WebP, GIF, TIFF, AVIF, MP4, MOV",
  "upload.maxSize": "Max 50MB",
  "upload.preview": "Preview",
  "error.title": "Verification Error",
  "error.unsupportedFormat":
    "Unsupported file format. Please upload JPEG, PNG, WebP, GIF, TIFF, AVIF images or MP4, MOV videos.",
  "error.fileTooLarge": "File size exceeds 50MB limit.",
  "button.retry": "Retry",
  "button.verifyAnother": "Verify Another Image",
  "result.aiDetected": "AI Generation Marker Detected",
  "result.aiDetected.desc":
    "This image contains C2PA metadata indicating it was AI-generated",
  "result.hasCredentials": "Contains Content Credentials",
  "result.hasCredentials.desc":
    "This image contains C2PA digital signature, but is not explicitly marked as AI-generated",
  "result.noCredentials": "No C2PA Data Detected",
  "result.noCredentials.desc":
    "This image does not contain C2PA digital signature. This does not mean the image is not AI-generated.",
  "result.provider": "AI Provider",
  "result.signer": "Signer",
  "result.signedAt": "Signed At",
  "result.assertions": "Assertions",
  "result.validationStatus": "Validation Status",
  "result.valid": "Valid",
  "result.invalid": "Invalid",
  "result.unknown": "Unknown",
  "footer.builtWith": "Built with",
  "footer.caiLink": "Content Authenticity Initiative",
  "footer.builtWithSuffix": "open source project",
  "footer.c2paStandard": "C2PA Standard",
  "footer.privacy": "Frontend Only · Privacy Friendly",
  // Tech info
  "tech.title": "Detection Technology",
  "tech.c2pa.title": "C2PA / Content Credentials",
  "tech.c2pa.desc":
    "C2PA (Coalition for Content Provenance and Authenticity) is an open standard developed by Adobe, Microsoft, BBC and others for tracking the origin and history of digital content.",
  "tech.c2pa.supported": "Supported Providers",
  "tech.c2pa.openai": "DALL-E 3, ChatGPT images, Sora videos",
  "tech.c2pa.adobe": "All Firefly generated images",
  "tech.c2pa.google": "Some Imagen generated images",
  "tech.c2pa.microsoft": "Designer, Copilot generated images",
  "tech.synthid.title": "Google SynthID",
  "tech.synthid.desc":
    "Google's proprietary invisible watermarking technology embedded in Imagen and Gemini generated images. Currently only detectable through Google's tools, not supported by this tool.",
  "tech.limitations.title": "Detection Limitations",
  "tech.limitations.desc": "The following cannot be detected by this tool",
  "tech.limitations.midjourney": "Midjourney - does not add any metadata markers",
  "tech.limitations.sd": "Local Stable Diffusion - no built-in watermark",
  "tech.limitations.removed": "Images with metadata removed",
  "tech.limitations.screenshot": "Screenshots or re-compressed images",
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("zh");

  useEffect(() => {
    const stored = localStorage.getItem("language") as Language | null;
    if (stored) {
      setLanguage(stored);
    } else {
      // 检测浏览器语言
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith("zh")) {
        setLanguage("zh");
      } else {
        setLanguage("en");
      }
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string): string => {
    const translations = language === "zh" ? zhTranslations : enTranslations;
    return translations[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage: handleSetLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

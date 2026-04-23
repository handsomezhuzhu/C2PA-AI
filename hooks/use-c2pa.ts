"use client";

import { useState, useCallback, useRef, useEffect } from "react";

// C2PA Manifest 类型定义
export interface C2PAManifest {
  title?: string;
  format?: string;
  instance_id?: string;
  claim_generator?: string;
  signature_info?: {
    issuer?: string;
    cert_serial_number?: string;
    time?: string;
    alg?: string;
  };
  assertions?: Array<{
    label: string;
    data: Record<string, unknown>;
  }>;
  ingredients?: Array<{
    title?: string;
    format?: string;
    instance_id?: string;
    relationship?: string;
  }>;
}

export interface C2PAManifestStore {
  active_manifest?: string;
  manifests?: Record<string, C2PAManifest>;
  validation_status?: Array<{
    code: string;
    url?: string;
    explanation?: string;
  }>;
}

export interface C2PAResult {
  hasC2PA: boolean;
  manifestStore: C2PAManifestStore | null;
  isAIGenerated: boolean;
  aiProvider: string | null;
  signedBy: string | null;
  generationTime: string | null;
  validationStatus: "valid" | "invalid" | "unknown";
  validationMessages: string[];
}

export interface UseC2PAReturn {
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  result: C2PAResult | null;
  verifyFile: (file: File) => Promise<void>;
  reset: () => void;
}

// C2PA SDK 类型
interface C2PAReader {
  manifestStore: () => Promise<C2PAManifestStore | null>;
  free: () => Promise<void>;
}

interface C2PAInstance {
  reader: {
    fromBlob: (mimeType: string, blob: Blob) => Promise<C2PAReader>;
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type C2PAModule = { createC2pa: (options?: { wasmSrc?: string }) => Promise<any> };

// 全局 SDK 实例缓存
let c2paInstance: C2PAInstance | null = null;
let c2paInitPromise: Promise<C2PAInstance> | null = null;
let c2paModule: C2PAModule | null = null;

// C2PA SDK 版本
const C2PA_VERSION = "0.6.1";

// CDN 源配置 - 多源 fallback
const CDN_SOURCES = [
  // 国内镜像优先 (npmmirror - 原淘宝镜像)
  {
    name: "npmmirror",
    module: `https://registry.npmmirror.com/@contentauth/c2pa-web/${C2PA_VERSION}/files/dist/c2pa.esm.min.js`,
    wasm: `https://registry.npmmirror.com/@contentauth/c2pa-web/${C2PA_VERSION}/files/dist/assets/wasm/c2pa.wasm`,
  },
  // jsdelivr (国内有节点)
  {
    name: "jsdelivr",
    module: `https://cdn.jsdelivr.net/npm/@contentauth/c2pa-web@${C2PA_VERSION}/dist/c2pa.esm.min.js`,
    wasm: `https://cdn.jsdelivr.net/npm/@contentauth/c2pa-web@${C2PA_VERSION}/dist/assets/wasm/c2pa.wasm`,
  },
  // unpkg 备用
  {
    name: "unpkg",
    module: `https://unpkg.com/@contentauth/c2pa-web@${C2PA_VERSION}/dist/c2pa.esm.min.js`,
    wasm: `https://unpkg.com/@contentauth/c2pa-web@${C2PA_VERSION}/dist/assets/wasm/c2pa.wasm`,
  },
  // esm.sh 备用
  {
    name: "esm.sh",
    module: `https://esm.sh/@contentauth/c2pa-web@${C2PA_VERSION}`,
    wasm: `https://esm.sh/@contentauth/c2pa-web@${C2PA_VERSION}/dist/assets/wasm/c2pa.wasm`,
  },
];

// 当前使用的 CDN 源索引
let currentCDNIndex = 0;
let currentWasmUrl = CDN_SOURCES[0].wasm;

// 测试 URL 是否可访问
async function testUrl(url: string, timeout = 5000): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    const response = await fetch(url, { 
      method: "HEAD", 
      signal: controller.signal,
      mode: "cors",
    });
    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

// 从 CDN 动态加载 ES Module，带 fallback
async function loadC2paModule(): Promise<C2PAModule> {
  if (c2paModule) return c2paModule;
  
  // 尝试每个 CDN 源
  for (let i = currentCDNIndex; i < CDN_SOURCES.length; i++) {
    const source = CDN_SOURCES[i];
    try {
      // 先测试 WASM 文件是否可访问（通常更能反映 CDN 可用性）
      const wasmAccessible = await testUrl(source.wasm, 3000);
      if (!wasmAccessible && i < CDN_SOURCES.length - 1) {
        continue; // 跳过不可用的源
      }
      
      c2paModule = await import(/* webpackIgnore: true */ source.module) as C2PAModule;
      currentCDNIndex = i;
      currentWasmUrl = source.wasm;
      return c2paModule;
    } catch (err) {
      if (i === CDN_SOURCES.length - 1) {
        throw new Error(`所有 CDN 源均不可用: ${err}`);
      }
      // 继续尝试下一个源
    }
  }
  
  throw new Error("无法加载 C2PA SDK");
}

// 初始化 C2PA SDK
async function initializeC2PA(): Promise<C2PAInstance> {
  if (c2paInstance) return c2paInstance;
  if (c2paInitPromise) return c2paInitPromise;

  c2paInitPromise = (async () => {
    try {
      const mod = await loadC2paModule();
      
      const c2pa = await mod.createC2pa({
        wasmSrc: currentWasmUrl,
      });
      
      c2paInstance = c2pa as C2PAInstance;
      return c2paInstance;
    } catch (err) {
      c2paInitPromise = null;
      throw err;
    }
  })();

  return c2paInitPromise;
}

// 解析 AI 生成信息
function parseAIInfo(manifestStore: C2PAManifestStore): {
  isAIGenerated: boolean;
  aiProvider: string | null;
} {
  if (!manifestStore?.active_manifest || !manifestStore?.manifests) {
    return { isAIGenerated: false, aiProvider: null };
  }

  const activeManifest = manifestStore.manifests[manifestStore.active_manifest];
  if (!activeManifest) {
    return { isAIGenerated: false, aiProvider: null };
  }

  const assertions = activeManifest.assertions || [];

  // 检查是否有 AI 生成相关的断言
  for (const assertion of assertions) {
    const label = assertion.label.toLowerCase();
    const data = assertion.data;

    // c2pa.actions 断言中的 AI 生成标记
    if (label.includes("actions") && data) {
      const actions = (data as { actions?: Array<{ action?: string; softwareAgent?: unknown }> }).actions;
      if (Array.isArray(actions)) {
        for (const action of actions) {
          if (
            action.action?.includes("c2pa.created") ||
            action.action?.includes("c2pa.generated")
          ) {
            // softwareAgent 可能是字符串或对象
            let agentStr = "";
            if (typeof action.softwareAgent === "string") {
              agentStr = action.softwareAgent;
            } else if (action.softwareAgent && typeof action.softwareAgent === "object") {
              // 可能是 { name: "...", version: "..." } 格式
              const agentObj = action.softwareAgent as { name?: string; version?: string };
              agentStr = agentObj.name || JSON.stringify(action.softwareAgent);
            }
            
            const agentLower = agentStr.toLowerCase();
            
            if (
              agentLower.includes("openai") ||
              agentLower.includes("dall-e") ||
              agentLower.includes("chatgpt")
            ) {
              return { isAIGenerated: true, aiProvider: "OpenAI" };
            }
            if (
              agentLower.includes("adobe") ||
              agentLower.includes("firefly")
            ) {
              return { isAIGenerated: true, aiProvider: "Adobe Firefly" };
            }
            if (
              agentLower.includes("google") ||
              agentLower.includes("imagen")
            ) {
              return { isAIGenerated: true, aiProvider: "Google Imagen" };
            }
            if (agentLower.includes("microsoft")) {
              return { isAIGenerated: true, aiProvider: "Microsoft" };
            }
            if (agentLower.includes("stability")) {
              return { isAIGenerated: true, aiProvider: "Stability AI" };
            }
            // 通用 AI 生成检测
            return { isAIGenerated: true, aiProvider: agentStr || "未知 AI 工具" };
          }
        }
      }
    }

    // 检查 digitalSourceType 断言
    if (label.includes("digital-source-type") || label.includes("digitalsourcetype")) {
      const sourceType = String(data?.digitalSourceType || data?.["digital_source_type"] || "");
      if (
        sourceType.includes("trainedAlgorithmicMedia") ||
        sourceType.includes("generatedMedia") ||
        sourceType.includes("compositeWithTrainedAlgorithmicMedia")
      ) {
        return { isAIGenerated: true, aiProvider: null };
      }
    }
  }

  // 从 claim_generator 推断
  const generator = activeManifest.claim_generator?.toLowerCase() || "";
  if (generator.includes("openai") || generator.includes("dall-e")) {
    return { isAIGenerated: true, aiProvider: "OpenAI" };
  }
  if (generator.includes("adobe") || generator.includes("firefly")) {
    return { isAIGenerated: true, aiProvider: "Adobe Firefly" };
  }
  if (generator.includes("google") || generator.includes("imagen")) {
    return { isAIGenerated: true, aiProvider: "Google Imagen" };
  }

  return { isAIGenerated: false, aiProvider: null };
}

// 获取签名信息
function getSignatureInfo(manifestStore: C2PAManifestStore): {
  signedBy: string | null;
  generationTime: string | null;
} {
  if (!manifestStore?.active_manifest || !manifestStore?.manifests) {
    return { signedBy: null, generationTime: null };
  }

  const activeManifest = manifestStore.manifests[manifestStore.active_manifest];
  const sigInfo = activeManifest?.signature_info;

  return {
    signedBy: sigInfo?.issuer || null,
    generationTime: sigInfo?.time || null,
  };
}

// 解析验证状态
function parseValidationStatus(manifestStore: C2PAManifestStore): {
  validationStatus: "valid" | "invalid" | "unknown";
  validationMessages: string[];
} {
  const validationStatus = manifestStore?.validation_status || [];

  if (validationStatus.length === 0) {
    return { validationStatus: "valid", validationMessages: [] };
  }

  const messages = validationStatus.map(
    (v) => v.explanation || v.code || "未知验证问题"
  );

  const hasError = validationStatus.some(
    (v) =>
      v.code?.includes("error") ||
      v.code?.includes("invalid") ||
      v.code?.includes("failure")
  );

  return {
    validationStatus: hasError ? "invalid" : "unknown",
    validationMessages: messages,
  };
}

export function useC2PA(): UseC2PAReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<C2PAResult | null>(null);
  const readerRef = useRef<C2PAReader | null>(null);

  // 初始化 SDK
  useEffect(() => {
    let mounted = true;

    initializeC2PA()
      .then(() => {
        if (mounted) {
          setIsInitialized(true);
        }
      })
      .catch((err) => {
        if (mounted) {
          console.error("[v0] C2PA SDK 初始化失败:", err);
          setError("C2PA 验证引擎加载失败，请刷新页面重试");
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  // 清理 reader
  useEffect(() => {
    return () => {
      if (readerRef.current?.free) {
        readerRef.current.free();
      }
    };
  }, []);

  const verifyFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    // 清理之前的 reader
    if (readerRef.current?.free) {
      try {
        await readerRef.current.free();
      } catch {
        // ignore
      }
      readerRef.current = null;
    }

    try {
      const c2pa = await initializeC2PA();
      
      // 使用 any 类型进行动态 API 检测
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const c2paAny = c2pa as any;
      
      // 尝试不同的 API 调用方式
      let manifestStore: C2PAManifestStore | null = null;
      
      // 方式1: c2pa.read(blob)
      if (typeof c2paAny.read === "function") {
        const result = await c2paAny.read(file);
        manifestStore = result?.manifestStore || result;
      }
      // 方式2: c2pa.reader.fromBlob()
      else if (c2paAny.reader?.fromBlob) {
        const reader = await c2paAny.reader.fromBlob(file.type || "application/octet-stream", file);
        readerRef.current = reader;
        if (reader) {
          if (typeof reader.manifestStore === "function") {
            manifestStore = await reader.manifestStore();
          } else {
            manifestStore = reader.manifestStore;
          }
        }
      }
      // 方式3: 直接调用 c2pa(blob)
      else if (typeof c2paAny === "function") {
        const result = await c2paAny(file);
        manifestStore = result?.manifestStore || result;
      }

      if (!manifestStore || !manifestStore.active_manifest) {
        setResult({
          hasC2PA: false,
          manifestStore: null,
          isAIGenerated: false,
          aiProvider: null,
          signedBy: null,
          generationTime: null,
          validationStatus: "unknown",
          validationMessages: [],
        });
      } else {
        const { isAIGenerated, aiProvider } = parseAIInfo(manifestStore);
        const { signedBy, generationTime } = getSignatureInfo(manifestStore);
        const { validationStatus, validationMessages } =
          parseValidationStatus(manifestStore);

        setResult({
          hasC2PA: true,
          manifestStore,
          isAIGenerated,
          aiProvider,
          signedBy,
          generationTime,
          validationStatus,
          validationMessages,
        });
      }
    } catch (err) {
      console.error("[v0] 验证文件时出错:", err);
      setError(
        err instanceof Error ? err.message : "验证过程中发生未知错误"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    if (readerRef.current?.free) {
      readerRef.current.free();
      readerRef.current = null;
    }
  }, []);

  return {
    isLoading,
    isInitialized,
    error,
    result,
    verifyFile,
    reset,
  };
}

"use client";

import { useState } from "react";
import {
  Shield,
  ScanSearch,
  Info,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Github,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUpload } from "@/components/file-upload";
import { VerificationResult } from "@/components/verification-result";
import { TechInfo } from "@/components/tech-info";
import { useC2PA } from "@/hooks/use-c2pa";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("verify");
  const { isLoading, isInitialized, error, result, verifyFile, reset } =
    useC2PA();

  const handleFileSelect = async (file: File) => {
    await verifyFile(file);
  };

  const handleReset = () => {
    reset();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  AI 图片检测器
                </h1>
                <p className="text-xs text-muted-foreground">
                  C2PA / Content Credentials 验证工具
                </p>
              </div>
            </div>
            <a
              href="https://github.com/contentauth/c2pa-js"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              title="查看 c2pa-js 开源项目"
            >
              <Github className="w-5 h-5 text-muted-foreground" />
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl flex-1">
        {/* 重要声明横幅 */}
        <Card className="mb-6 border-amber-500/30 bg-amber-500/5">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-foreground">
                  辅助验证工具声明
                </p>
                <p className="text-muted-foreground mt-1">
                  本工具仅能检测包含 C2PA
                  数字签名或特定水印的图片。<strong>未检测到标记不代表图片不是 AI 生成的</strong>——许多
                  AI 工具（如 Midjourney、本地 Stable Diffusion
                  等）不添加任何可检测标记，或标记可能已被移除。
                  所有处理均在您的浏览器本地完成，文件不会上传到任何服务器。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 主要内容标签页 */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="verify" className="flex items-center gap-2">
              <ScanSearch className="w-4 h-4" />
              验证图片
            </TabsTrigger>
            <TabsTrigger value="info" className="flex items-center gap-2">
              <Info className="w-4 h-4" />
              支持的技术
            </TabsTrigger>
          </TabsList>

          <TabsContent value="verify" className="space-y-6">
            {/* SDK 初始化状态 */}
            {!isInitialized && (
              <Card className="bg-muted/30">
                <CardContent className="py-8 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">
                    正在加载 C2PA 验证引擎...
                  </p>
                </CardContent>
              </Card>
            )}

            {/* 文件上传区域 */}
            {isInitialized && (
              <>
                <FileUpload
                  onFileSelect={handleFileSelect}
                  isLoading={isLoading}
                  disabled={!isInitialized}
                />

                {/* 加载状态 */}
                {isLoading && (
                  <Card className="bg-muted/30">
                    <CardContent className="py-8 flex flex-col items-center justify-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">
                        正在分析文件中的 C2PA 数据...
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* 错误状态 */}
                {error && (
                  <Card className="border-destructive/30 bg-destructive/5">
                    <CardContent className="py-6">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-destructive">
                            验证出错
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {error}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-3"
                            onClick={handleReset}
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            重试
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 验证结果 */}
                {result && !isLoading && (
                  <div className="space-y-4">
                    <VerificationResult result={result} />
                    <div className="flex justify-center">
                      <Button variant="outline" onClick={handleReset}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        验证另一张图片
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="info">
            <TechInfo />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>
              基于{" "}
              <a
                href="https://opensource.contentauthenticity.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Content Authenticity Initiative
              </a>{" "}
              开源项目构建
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://c2pa.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                C2PA 标准
              </a>
              <span>•</span>
              <span>纯前端 · 隐私友好</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

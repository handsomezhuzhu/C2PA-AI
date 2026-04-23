"use client";

import { useState, useRef } from "react";
import {
  ScanSearch,
  Info,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUpload, type FileUploadRef } from "@/components/file-upload";
import { VerificationResult } from "@/components/verification-result";
import { TechInfo } from "@/components/tech-info";
import { Header } from "@/components/header";
import { useC2PA } from "@/hooks/use-c2pa";
import { useLanguage } from "@/components/language-provider";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("verify");
  const fileUploadRef = useRef<FileUploadRef>(null);
  const { isLoading, isInitialized, error, result, verifyFile, reset } =
    useC2PA();
  const { t } = useLanguage();

  const handleFileSelect = async (file: File) => {
    await verifyFile(file);
  };

  const handleReset = () => {
    reset();
  };

  const handleFullReset = () => {
    reset();
    fileUploadRef.current?.clear();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-4xl flex-1">
        {/* 重要声明横幅 */}
        <Card className="mb-6 border-amber-500/30 bg-amber-500/5">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-foreground">
                  {t("app.disclaimer.title")}
                </p>
                <p className="text-muted-foreground mt-1">
                  {t("app.disclaimer.text1")}
                  <strong className="text-destructive">{t("app.disclaimer.highlight")}</strong>
                  {t("app.disclaimer.text2")}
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
              {t("tab.verify")}
            </TabsTrigger>
            <TabsTrigger value="info" className="flex items-center gap-2">
              <Info className="w-4 h-4" />
              {t("tab.info")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="verify" className="space-y-6">
            {/* SDK 初始化状态 */}
            {!isInitialized && (
              <Card className="bg-muted/30">
                <CardContent className="py-8 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">
                    {t("upload.loading")}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* 文件上传区域 */}
            {isInitialized && (
              <>
                <FileUpload
                  ref={fileUploadRef}
                  onFileSelect={handleFileSelect}
                  onClear={handleReset}
                  isLoading={isLoading}
                  disabled={!isInitialized}
                />

                {/* 加载状态 */}
                {isLoading && (
                  <Card className="bg-muted/30">
                    <CardContent className="py-8 flex flex-col items-center justify-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">
                        {t("upload.analyzing")}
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
                            {t("error.title")}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {error}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-3"
                            onClick={handleFullReset}
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            {t("button.retry")}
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
                      <Button variant="outline" onClick={handleFullReset}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        {t("button.verifyAnother")}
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
              {t("footer.builtWith")}{" "}
              <a
                href="https://opensource.contentauthenticity.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {t("footer.caiLink")}
              </a>{" "}
              {t("footer.builtWithSuffix")}
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://c2pa.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                {t("footer.c2paStandard")}
              </a>
              <span>•</span>
              <span>{t("footer.privacy")}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

"use client";

import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Bot,
  Building2,
  Clock,
  FileCheck,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { C2PAResult } from "@/hooks/use-c2pa";

interface VerificationResultProps {
  result: C2PAResult;
}

export function VerificationResult({ result }: VerificationResultProps) {
  const [showRawData, setShowRawData] = useState(false);

  // 判断总体状态
  const getOverallStatus = () => {
    if (!result.hasC2PA) {
      return {
        type: "no-data" as const,
        icon: ShieldAlert,
        title: "未检测到 C2PA 数据",
        description:
          "此文件不包含 C2PA Content Credentials 数字签名信息。这可能意味着：文件是由不支持 C2PA 的工具创建的，或签名信息已被移除。",
        color: "text-amber-500",
        bgColor: "bg-amber-500/10",
        borderColor: "border-amber-500/20",
      };
    }

    if (result.isAIGenerated) {
      return {
        type: "ai-detected" as const,
        icon: Bot,
        title: "检测到 AI 生成标记",
        description: `此文件包含有效的 C2PA 签名，表明它是由${result.aiProvider || "AI 工具"}生成的。`,
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
      };
    }

    if (result.validationStatus === "valid") {
      return {
        type: "valid" as const,
        icon: ShieldCheck,
        title: "C2PA 签名有效",
        description:
          "此文件包含有效的 C2PA Content Credentials，但未检测到明确的 AI 生成标记。",
        color: "text-emerald-500",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/20",
      };
    }

    return {
      type: "warning" as const,
      icon: AlertTriangle,
      title: "C2PA 签名存在问题",
      description: "检测到 C2PA 数据，但验证过程中发现一些问题。",
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      borderColor: "border-amber-500/20",
    };
  };

  const status = getOverallStatus();
  const StatusIcon = status.icon;

  return (
    <div className="space-y-4">
      {/* 主要结果卡片 */}
      <Card
        className={cn(
          "border-2 transition-all",
          status.borderColor,
          status.bgColor
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start gap-4">
            <div className={cn("p-3 rounded-full", status.bgColor)}>
              <StatusIcon className={cn("w-8 h-8", status.color)} />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className={cn("text-xl font-semibold", status.color)}>
                {status.title}
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {status.description}
              </p>
            </div>
          </div>
        </CardHeader>

        {result.hasC2PA && (
          <CardContent className="pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* AI 生成状态 */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                <Bot className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">AI 生成</p>
                  <p className="font-medium truncate">
                    {result.isAIGenerated ? (
                      <span className="flex items-center gap-1.5">
                        <Badge variant="default" className="bg-blue-500">
                          是
                        </Badge>
                        {result.aiProvider && (
                          <span className="text-sm text-muted-foreground">
                            {result.aiProvider}
                          </span>
                        )}
                      </span>
                    ) : (
                      <Badge variant="secondary">未明确标记</Badge>
                    )}
                  </p>
                </div>
              </div>

              {/* 签名者 */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                <Building2 className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">签名机构</p>
                  <p className="font-medium truncate">
                    {result.signedBy || "未知"}
                  </p>
                </div>
              </div>

              {/* 签名时间 */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                <Clock className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">签名时间</p>
                  <p className="font-medium truncate">
                    {result.generationTime
                      ? new Date(result.generationTime).toLocaleString("zh-CN")
                      : "未知"}
                  </p>
                </div>
              </div>

              {/* 验证状态 */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                <FileCheck className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">验证状态</p>
                  <p className="font-medium">
                    {result.validationStatus === "valid" && (
                      <span className="flex items-center gap-1.5 text-emerald-600">
                        <CheckCircle2 className="w-4 h-4" />
                        有效
                      </span>
                    )}
                    {result.validationStatus === "invalid" && (
                      <span className="flex items-center gap-1.5 text-destructive">
                        <XCircle className="w-4 h-4" />
                        无效
                      </span>
                    )}
                    {result.validationStatus === "unknown" && (
                      <span className="flex items-center gap-1.5 text-amber-600">
                        <AlertTriangle className="w-4 h-4" />
                        需注意
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* 验证警告信息 */}
            {result.validationMessages.length > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-sm font-medium text-amber-600 flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  验证警告
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {result.validationMessages.map((msg, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-500 mt-1">•</span>
                      {msg}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 原始数据展开 */}
            {result.manifestStore && (
              <div className="mt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRawData(!showRawData)}
                  className="w-full justify-between text-muted-foreground hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    查看原始 C2PA 数据
                  </span>
                  {showRawData ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>

                {showRawData && (
                  <div className="mt-2 p-4 rounded-lg bg-muted/50 overflow-auto max-h-[400px]">
                    <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap break-all">
                      {JSON.stringify(result.manifestStore, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* 免责声明 */}
      <Card className="bg-muted/30 border-muted">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">重要提示</p>
              <p>
                此工具仅检测嵌入的数字签名和水印标记。
                <strong>未检测到标记不代表图片不是 AI 生成的</strong>
                ——许多 AI 工具（如 Midjourney、本地运行的 Stable
                Diffusion）不添加任何可检测的标记，或标记可能已被移除。
                请结合其他判断方法综合评估。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

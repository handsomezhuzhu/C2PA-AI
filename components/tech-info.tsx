"use client";

import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Fingerprint,
  Eye,
  Sparkles,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TechItem {
  name: string;
  provider: string;
  description: string;
  detectable: boolean;
  note?: string;
  link?: string;
}

const C2PA_PROVIDERS: TechItem[] = [
  {
    name: "Adobe Firefly",
    provider: "Adobe",
    description: "所有 Firefly 生成的图片都包含 C2PA 签名",
    detectable: true,
    link: "https://www.adobe.com/products/firefly.html",
  },
  {
    name: "DALL-E 3 / ChatGPT",
    provider: "OpenAI",
    description: "通过 ChatGPT 和 API 生成的图片包含 C2PA 签名",
    detectable: true,
    link: "https://openai.com/dall-e-3",
  },
  {
    name: "Sora",
    provider: "OpenAI",
    description: "AI 视频生成工具，视频包含 C2PA 签名",
    detectable: true,
    link: "https://openai.com/sora",
  },
  {
    name: "Imagen",
    provider: "Google",
    description: "同时使用 C2PA 和 SynthID 双重标记",
    detectable: true,
    link: "https://deepmind.google/technologies/imagen/",
  },
  {
    name: "Microsoft Designer",
    provider: "Microsoft",
    description: "Azure AI 服务生成的内容包含 C2PA 签名",
    detectable: true,
    link: "https://designer.microsoft.com/",
  },
];

const OTHER_TECH: TechItem[] = [
  {
    name: "SynthID",
    provider: "Google DeepMind",
    description: "像素级隐写水印，肉眼不可见，能抵抗裁剪和压缩",
    detectable: false,
    note: "需要 Google 专有工具检测",
    link: "https://deepmind.google/technologies/synthid/",
  },
  {
    name: "Midjourney",
    provider: "Midjourney",
    description: "目前不支持 C2PA，无可检测的数字签名",
    detectable: false,
    note: "截至 2026 年初仍未实现",
  },
  {
    name: "Stable Diffusion",
    provider: "开源 / 第三方",
    description: "开源模型，默认无标记，部分托管服务可能添加",
    detectable: false,
    note: "取决于使用的界面和服务",
  },
];

function TechCard({
  item,
  showDetectionBadge = true,
}: {
  item: TechItem;
  showDetectionBadge?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
      <div className="flex-shrink-0 mt-0.5">
        {item.detectable ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        ) : (
          <XCircle className="w-5 h-5 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-medium text-foreground">{item.name}</h4>
          <Badge variant="outline" className="text-xs">
            {item.provider}
          </Badge>
          {showDetectionBadge && (
            <Badge
              variant={item.detectable ? "default" : "secondary"}
              className={
                item.detectable ? "bg-emerald-500 hover:bg-emerald-600" : ""
              }
            >
              {item.detectable ? "可检测" : "不可检测"}
            </Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
        {item.note && (
          <p className="mt-1 text-xs text-amber-600 dark:text-amber-500">
            注：{item.note}
          </p>
        )}
        {item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            了解更多
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}

export function TechInfo() {
  return (
    <div className="space-y-6">
      {/* C2PA 支持的厂商 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Fingerprint className="w-5 h-5 text-primary" />
            支持 C2PA 的 AI 工具
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            这些工具生成的内容包含可验证的 C2PA Content Credentials 数字签名
          </p>
        </CardHeader>
        <CardContent className="grid gap-3">
          {C2PA_PROVIDERS.map((item) => (
            <TechCard key={item.name} item={item} />
          ))}
        </CardContent>
      </Card>

      {/* 其他技术和不支持的工具 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Eye className="w-5 h-5 text-muted-foreground" />
            其他水印技术 / 不支持的工具
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            这些工具使用专有水印或不添加任何可检测标记
          </p>
        </CardHeader>
        <CardContent className="grid gap-3">
          {OTHER_TECH.map((item) => (
            <TechCard key={item.name} item={item} showDetectionBadge={false} />
          ))}
        </CardContent>
      </Card>

      {/* C2PA 技术说明 */}
      <Card className="bg-muted/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-primary" />
            什么是 C2PA / Content Credentials?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">C2PA</strong>（Coalition for
            Content Provenance and
            Authenticity）是一个开放的技术标准，由Adobe、Microsoft、Google、BBC、Intel
            等公司共同创建。它通过在媒体文件中嵌入加密签名的元数据，记录内容的来源和编辑历史。
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="p-3 rounded-lg bg-background">
              <h4 className="font-medium text-foreground flex items-center gap-2 mb-1">
                <Building2 className="w-4 h-4" />
                对于 AI 内容
              </h4>
              <p>
                C2PA 签名证明内容是由特定 AI
                系统生成的，帮助识别合成媒体，提高透明度。
              </p>
            </div>
            <div className="p-3 rounded-lg bg-background">
              <h4 className="font-medium text-foreground flex items-center gap-2 mb-1">
                <Fingerprint className="w-4 h-4" />
                对于真实照片
              </h4>
              <p>
                相机厂商（如 Leica、Nikon、Sony）也采用 C2PA
                证明照片是真实拍摄的。
              </p>
            </div>
          </div>

          <p>
            <strong className="text-foreground">SynthID</strong> 是 Google
            DeepMind 开发的另一种技术，它将水印直接嵌入像素数据中，肉眼不可见但能抵抗裁剪、压缩等操作。不过，SynthID
            只能由 Google 的专有工具检测。
          </p>

          <div className="pt-2 border-t">
            <a
              href="https://c2pa.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              了解更多关于 C2PA 标准
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

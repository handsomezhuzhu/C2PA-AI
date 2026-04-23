"use client";

import { useCallback, useState, useEffect } from "react";
import { Upload, ImageIcon, X, FileWarning, Clipboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

const SUPPORTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/tiff",
  "image/avif",
  "video/mp4",
  "video/quicktime",
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export function FileUpload({
  onFileSelect,
  isLoading = false,
  disabled = false,
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (!SUPPORTED_TYPES.includes(file.type)) {
      return "不支持的文件格式。请上传 JPEG、PNG、WebP、GIF、TIFF、AVIF 图片或 MP4、MOV 视频。";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "文件大小超过 50MB 限制。";
    }
    return null;
  }, []);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);

      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setFileName(file.name);

      // 生成预览
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPreview(null);
      }

      onFileSelect(file);
    },
    [onFileSelect, validateFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);

      if (disabled || isLoading) return;

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile, disabled, isLoading]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!disabled && !isLoading) {
        setIsDragOver(true);
      }
    },
    [disabled, isLoading]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const clearFile = useCallback(() => {
    setPreview(null);
    setFileName(null);
    setError(null);
  }, []);

  // 处理 Ctrl+V 粘贴
  const handlePaste = useCallback(
    (e: ClipboardEvent) => {
      if (disabled || isLoading) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/") || item.type.startsWith("video/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            // 为粘贴的文件生成一个名称
            const extension = file.type.split("/")[1] || "png";
            const pastedFile = new File(
              [file],
              `pasted-image-${Date.now()}.${extension}`,
              { type: file.type }
            );
            handleFile(pastedFile);
          }
          break;
        }
      }
    },
    [handleFile, disabled, isLoading]
  );

  // 添加全局粘贴事件监听
  useEffect(() => {
    document.addEventListener("paste", handlePaste);
    return () => {
      document.removeEventListener("paste", handlePaste);
    };
  }, [handlePaste]);

  return (
    <div className="w-full">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-200",
          "min-h-[280px] p-6",
          isDragOver
            ? "border-primary bg-primary/5 scale-[1.02]"
            : "border-muted-foreground/25 hover:border-muted-foreground/50 bg-muted/30",
          (disabled || isLoading) && "opacity-50 cursor-not-allowed",
          !disabled && !isLoading && "cursor-pointer"
        )}
      >
        <input
          type="file"
          accept={SUPPORTED_TYPES.join(",")}
          onChange={handleInputChange}
          disabled={disabled || isLoading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />

        {preview ? (
          <div className="relative w-full max-w-sm">
            <img
              src={preview}
              alt="预览"
              className="w-full h-auto max-h-[200px] object-contain rounded-lg shadow-sm"
            />
            {!isLoading && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearFile();
                }}
                className="absolute -top-2 -right-2 p-1 rounded-full bg-destructive text-destructive-foreground shadow-md hover:bg-destructive/90 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            {fileName && (
              <p className="mt-3 text-sm text-muted-foreground text-center truncate">
                {fileName}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <div
              className={cn(
                "p-4 rounded-full transition-colors",
                isDragOver ? "bg-primary/10" : "bg-muted"
              )}
            >
              {error ? (
                <FileWarning className="w-10 h-10 text-destructive" />
              ) : (
                <Upload
                  className={cn(
                    "w-10 h-10 transition-colors",
                    isDragOver ? "text-primary" : "text-muted-foreground"
                  )}
                />
              )}
            </div>

            <div>
              <p className="text-base font-medium text-foreground">
                {isDragOver ? "释放以上传文件" : "拖放图片或视频到这里"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                或点击选择文件
              </p>
              <p className="mt-1 text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Clipboard className="w-3 h-3" />
                <span>支持 Ctrl+V 粘贴图片</span>
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ImageIcon className="w-4 h-4" />
              <span>支持 JPEG, PNG, WebP, GIF, TIFF, AVIF, MP4, MOV</span>
            </div>

            <p className="text-xs text-muted-foreground">最大 50MB</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
          <p className="text-sm text-destructive flex items-center gap-2">
            <FileWarning className="w-4 h-4 flex-shrink-0" />
            {error}
          </p>
        </div>
      )}
    </div>
  );
}

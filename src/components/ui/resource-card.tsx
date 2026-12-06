import * as React from "react";
import {
  FileText,
  FileSpreadsheet,
  Download,
  Eye,
  User,
  Calendar,
  Sparkles,
  LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ResourceCardProps {
  title: string;
  subject: string;
  chapter?: string;
  grade?: string;
  fileType?: "pdf" | "doc" | "sheet" | "link" | "activity";
  fileSize?: string;
  teacherName?: string;
  uploadedAt?: string;
  downloadsCount?: number;
  downloadUrl?: string;
  onDownload?: () => void;
  onPreview?: () => void;
  badge?: string;
  variant?: "default" | "compact" | "featured";
  className?: string;
}

export function ResourceCard({
  title,
  subject,
  chapter,
  grade,
  fileType = "pdf",
  fileSize,
  teacherName,
  uploadedAt,
  downloadsCount,
  downloadUrl,
  onDownload,
  onPreview,
  badge,
  variant = "default",
  className,
}: ResourceCardProps) {
  const fileIcons: Record<string, { icon: LucideIcon; bg: string; color: string; label: string }> = {
    pdf: {
      icon: FileText,
      bg: "bg-[#F8DDD9]",
      color: "text-terracotta-dark",
      label: "PDF Document",
    },
    doc: {
      icon: FileText,
      bg: "bg-[#2C5D7D]/10",
      color: "text-[#2C5D7D]",
      label: "Word Document",
    },
    sheet: {
      icon: FileSpreadsheet,
      bg: "bg-emerald-50",
      color: "text-emerald-700",
      label: "Worksheet",
    },
    activity: { icon: FileText, bg: "bg-pink-soft", color: "text-terracotta-dark", label: "Practice activity" },
    link: {
      icon: Sparkles,
      bg: "bg-[#FAF7F3]",
      color: "text-[#12324D]",
      label: "Learning Link",
    },
  };

  const currentType = fileIcons[fileType] || fileIcons.pdf;
  const TypeIcon = currentType.icon;

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E6D9D4] bg-white transition-all hover:border-[#C75A4B]/50 hover:shadow-xs",
          className
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              currentType.bg,
              currentType.color
            )}
          >
            <TypeIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-[#12324D] truncate">{title}</h4>
            <p className="text-[11px] text-[#64748B] truncate">
              {subject} {chapter && `• ${chapter}`}
            </p>
          </div>
        </div>

        {downloadUrl ? (
          <a
            href={downloadUrl}
            download
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6D9D4] text-[#12324D] hover:bg-[#F8DDD9] hover:text-terracotta-dark transition-colors"
            aria-label={`Download ${title}`}
          >
            <Download className="h-3.5 w-3.5" />
          </a>
        ) : onDownload ? (
          <button
            type="button"
            onClick={onDownload}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6D9D4] text-[#12324D] hover:bg-[#F8DDD9] hover:text-terracotta-dark transition-colors cursor-pointer"
            aria-label={`Download ${title}`}
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl border border-[#E6D9D4] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C75A4B]/50 hover:shadow-[0_8px_20px_rgba(18,50,77,0.06)]",
        variant === "featured" && "border-[#C75A4B] bg-[#FFFDF9]",
        className
      )}
    >
      <div>
        {/* Top Badges & Type Icon */}
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
              currentType.bg,
              currentType.color
            )}
          >
            <TypeIcon className="h-5 w-5" />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 justify-end">
            {grade && (
              <Badge variant="outline" size="sm">
                {grade}
              </Badge>
            )}
            {badge ? (
              <Badge variant="terracotta" size="sm">
                {badge}
              </Badge>
            ) : (
              <Badge variant="default" size="sm">
                {subject}
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="mt-4">
          {chapter && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-terracotta-dark">
              {chapter}
            </p>
          )}
          <h3 className="mt-1 font-bold text-base text-[#12324D] group-hover:text-terracotta-dark transition-colors leading-snug">
            {title}
          </h3>
        </div>

        {/* Metadata info */}
        <div className="mt-3 flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-[#64748B]">
          {teacherName && (
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{teacherName}</span>
            </span>
          )}
          {fileSize && <span>• {fileSize}</span>}
          {uploadedAt && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>{uploadedAt}</span>
            </span>
          )}
          {downloadsCount !== undefined && (
            <span>• {downloadsCount} downloads</span>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-4 border-t border-[#FAF7F3] flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#64748B]">
          {currentType.label}
        </span>

        <div className="flex items-center gap-2">
          {onPreview && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onPreview}
              aria-label={`View ${title}`}
              className="h-8 px-2.5 text-xs gap-1"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>View</span>
            </Button>
          )}

          {downloadUrl ? (
            <a href={downloadUrl} download className={buttonStyles({ size: "sm", className: "h-8 px-3 text-xs gap-1.5 shadow-xs" })}>
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </a>
          ) : onDownload ? (
            <Button
              size="sm"
              onClick={onDownload}
              className="h-8 px-3 text-xs gap-1.5 shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

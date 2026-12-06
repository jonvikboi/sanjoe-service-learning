import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export interface SectionHeadingProps {
  badge?: string;
  badgeVariant?: "default" | "terracotta" | "navy" | "pink" | "blue" | "outline";
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center" | "right";
  useSerif?: boolean;
  inverted?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function SectionHeading({
  badge,
  badgeVariant = "terracotta",
  eyebrow,
  title,
  description,
  align = "left",
  useSerif = false,
  inverted = false,
  className,
  children,
}: SectionHeadingProps) {
  const alignClasses = {
    left: "text-left items-start",
    center: "text-center items-center mx-auto",
    right: "text-right items-end ml-auto",
  };

  return (
    <div
      className={cn(
        "flex flex-col mb-10 max-w-3xl",
        alignClasses[align],
        className
      )}
    >
      {badge && (
        <Badge variant={badgeVariant} className="mb-3">
          {badge}
        </Badge>
      )}

      {eyebrow && (
        <p
          className={cn(
            "text-xs font-bold uppercase tracking-wider mb-2",
            inverted ? "text-[#F4C7C3]" : "text-[#C75A4B]"
          )}
        >
          {eyebrow}
        </p>
      )}

      <h2
        className={cn(
          "text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight",
          useSerif ? "font-serif font-normal" : "font-sans",
          inverted ? "text-white" : "text-[#12324D]"
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "mt-4 text-base sm:text-lg leading-relaxed max-w-2xl",
            inverted ? "text-[#A9B3CE]" : "text-muted-text"
          )}
        >
          {description}
        </p>
      )}

      {children && <div className="mt-6 flex flex-wrap gap-4">{children}</div>}
    </div>
  );
}

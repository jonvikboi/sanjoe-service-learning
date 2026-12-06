import * as React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  badge?: string;
  badgeVariant?: "default" | "terracotta" | "navy" | "pink" | "blue";
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  useSerif?: boolean;
  variant?: "default" | "cream" | "navy";
}

export function PageHeader({
  title,
  description,
  badge,
  badgeVariant = "terracotta",
  breadcrumbs,
  actions,
  useSerif = false,
  variant = "cream",
  className,
  ...props
}: PageHeaderProps) {
  const variantStyles = {
    cream: "bg-[#FAF7F3] border-b border-[#E6D9D4] text-[#12324D]",
    default: "bg-white border-b border-[#E6D9D4] text-[#12324D]",
    navy: "bg-[#12324D] text-[#FAF7F3] border-b border-[#1D4366]",
  };

  const isNavy = variant === "navy";

  return (
    <section
      className={cn("py-10 sm:py-14 transition-colors", variantStyles[variant], className)}
      {...props}
    >
      <Container size="lg">
        {/* Breadcrumb Trail */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium mb-4 text-muted-text"
          >
            <Link
              href="/"
              className={cn(
                "inline-flex items-center gap-1 hover:text-[#C75A4B] transition-colors",
                isNavy ? "text-[#A9B3CE] hover:text-white" : "text-muted-text"
              )}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>

            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={idx}>
                  <ChevronRight
                    className={cn(
                      "h-3 w-3 shrink-0",
                      isNavy ? "text-[#2C5D7D]" : "text-[#94A3B8]"
                    )}
                  />
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className={cn(
                        "hover:text-[#C75A4B] transition-colors line-clamp-1",
                        isNavy ? "text-[#A9B3CE] hover:text-white" : "text-muted-text"
                      )}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current="page"
                      className={cn(
                        "font-semibold line-clamp-1",
                        isNavy ? "text-[#F4C7C3]" : "text-[#12324D]"
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            {badge && (
              <Badge variant={badgeVariant} className="mb-2">
                {badge}
              </Badge>
            )}

            <h1
              className={cn(
                "text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight",
                useSerif ? "font-serif font-normal" : "font-sans",
                isNavy ? "text-white" : "text-[#12324D]"
              )}
            >
              {title}
            </h1>

            {description && (
              <p
                className={cn(
                  "text-base sm:text-lg leading-relaxed max-w-2xl",
                  isNavy ? "text-[#A9B3CE]" : "text-muted-text"
                )}
              >
                {description}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex items-center gap-3 shrink-0 pt-2 md:pt-0">
              {actions}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

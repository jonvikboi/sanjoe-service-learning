"use client";

import * as React from "react";
import { Layers, Plus, Search, Trash2 } from "lucide-react";
import { EducationalContentItem } from "@/types";
import {
  deleteEducationalContentAction,
  saveEducationalContentAction,
} from "@/app/actions/lms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { LmsPageHeader } from "@/components/lms/lms-page-header";
import { SelectField, TextareaField } from "@/components/lms/form-fields";
import { StatusBanner } from "@/components/lms/status-banner";
import { ConfirmDialog } from "@/components/lms/confirm-dialog";

const CATEGORY_OPTIONS = [
  { label: "Science Curiosity", value: "Science Curiosity" },
  { label: "Math Concept", value: "Math Concept" },
  { label: "Study Strategy", value: "Study Strategy" },
  { label: "Wellness", value: "Wellness" },
  { label: "General Knowledge", value: "General Knowledge" },
];

const STATUS_OPTIONS = [
  { label: "Published", value: "PUBLISHED" },
  { label: "Draft", value: "DRAFT" },
];

export function TeacherContentManagerView({
  initialContent,
}: {
  initialContent: EducationalContentItem[];
}) {
  const [items, setItems] = React.useState<EducationalContentItem[]>(initialContent);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("ALL");

  const [title, setTitle] = React.useState("");
  const [category, setCategory] =
    React.useState<EducationalContentItem["category"]>("Science Curiosity");
  const [targetGrade, setTargetGrade] = React.useState("Grades 7–9");
  const [summary, setSummary] = React.useState("");
  const [body, setBody] = React.useState("");
  const [status, setStatus] = React.useState<"PUBLISHED" | "DRAFT">("PUBLISHED");

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [deleteTarget, setDeleteTarget] =
    React.useState<EducationalContentItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.targetGrade.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, categoryFilter]);

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFieldErrors({});
    try {
      const result = await saveEducationalContentAction({
        title,
        category,
        targetGrade,
        summary,
        body,
        status,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Please review the article fields.",
        });
        return;
      }

      setItems((prev) => [result.data!, ...prev]);
      setTitle("");
      setSummary("");
      setBody("");
      setBanner({
        type: "success",
        message: result.message || "Content saved.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Failed to save educational content.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await deleteEducationalContentAction(deleteTarget.id);
      if (result.success) {
        setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
        setBanner({
          type: "success",
          message: result.message || "Content removed.",
        });
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Learning Hub Publishing"
        badgeVariant="navy"
        title="Educational Content Library"
        description="Author science curiosities, study strategies, and enrichment articles for the Student Learning Hub."
        backHref="/teacher/dashboard"
      />

      {banner && (
        <StatusBanner
          type={banner.type}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-2xl border border-[#E6D9D4] bg-white p-5 sm:p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#12324D] pb-4 border-b border-[#FAF7F3]">
            Publish Learning Article
          </h2>

          <form onSubmit={handleSaveContent} className="mt-4 space-y-4">
            <Input
              label="Article Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., How Solar Panels Convert Sunlight"
              error={fieldErrors.title?.[0]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SelectField
                label="Category *"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as EducationalContentItem["category"])
                }
                options={CATEGORY_OPTIONS}
              />

              <Input
                label="Target Grades *"
                value={targetGrade}
                onChange={(e) => setTargetGrade(e.target.value)}
                placeholder="Grades 6–9"
                error={fieldErrors.targetGrade?.[0]}
              />
            </div>

            <Input
              label="Short Summary *"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence hook shown on student cards..."
              error={fieldErrors.summary?.[0]}
            />

            <TextareaField
              label="Article Body *"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write clear, age-appropriate explanation..."
              error={fieldErrors.body?.[0]}
            />

            <SelectField
              label="Publish Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as "PUBLISHED" | "DRAFT")}
              options={STATUS_OPTIONS}
            />

            <Button
              type="submit"
              isLoading={isSaving}
              leftIcon={<Plus className="h-4 w-4" />}
              className="w-full"
            >
              Save Content Item
            </Button>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-7">
                <Input
                  label="Search content"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles or grades..."
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div className="sm:col-span-5">
                <SelectField
                  label="Category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  options={[{ label: "All Categories", value: "ALL" }, ...CATEGORY_OPTIONS]}
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No content items found"
              description="Adjust your category filter or publish a new article."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery("");
                setCategoryFilter("ALL");
              }}
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#E6D9D4] bg-white p-5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="terracotta" size="sm">
                        {item.category}
                      </Badge>
                      <Badge
                        variant={item.status === "PUBLISHED" ? "success" : "warning"}
                        size="sm"
                        dot
                      >
                        {item.status}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        {item.targetGrade}
                      </Badge>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setDeleteTarget(item)}
                      className="text-[#C62828] hover:bg-rose-50 hover:text-[#C62828]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <h3 className="text-base font-bold text-[#12324D]">{item.title}</h3>
                  <p className="text-xs font-medium text-[#2C5D7D]">{item.summary}</p>
                  <p className="text-xs text-[#556579] leading-relaxed">{item.body}</p>
                  <p className="text-[11px] text-[#64748B]">
                    By {item.author} • {item.publishedAt}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Content Article?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
            : ""
        }
        confirmLabel="Delete Article"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import { Megaphone, Plus, Search, Trash2 } from "lucide-react";
import { AnnouncementItem } from "@/types";
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
} from "@/app/actions/lms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { LmsPageHeader } from "@/components/lms/lms-page-header";
import { SelectField, TextareaField } from "@/components/lms/form-fields";
import { StatusBanner } from "@/components/lms/status-banner";
import { ConfirmDialog } from "@/components/lms/confirm-dialog";

const PRIORITY_OPTIONS = [
  { label: "Normal Notice", value: "NORMAL" },
  { label: "High Priority", value: "HIGH" },
  { label: "Urgent Alert", value: "URGENT" },
];

const TARGET_OPTIONS = [
  { label: "All Students & Faculty", value: "ALL" },
  { label: "Students Only", value: "STUDENT" },
  { label: "Teachers Only", value: "TEACHER" },
];

export function TeacherAnnouncementsView({
  initialAnnouncements,
}: {
  initialAnnouncements: AnnouncementItem[];
}) {
  const [announcements, setAnnouncements] =
    React.useState<AnnouncementItem[]>(initialAnnouncements);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [priorityFilter, setPriorityFilter] = React.useState("ALL");

  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [priority, setPriority] = React.useState<"NORMAL" | "HIGH" | "URGENT">("HIGH");
  const [targetRole, setTargetRole] = React.useState<"ALL" | "STUDENT" | "TEACHER">("STUDENT");

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [deleteTarget, setDeleteTarget] = React.useState<AnnouncementItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return announcements.filter((ann) => {
      if (priorityFilter !== "ALL" && ann.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        ann.title.toLowerCase().includes(q) ||
        ann.content.toLowerCase().includes(q)
      );
    });
  }, [announcements, searchQuery, priorityFilter]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFieldErrors({});
    try {
      const result = await createAnnouncementAction({
        title,
        content,
        priority,
        targetRole,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Could not publish announcement.",
        });
        return;
      }

      setAnnouncements((prev) => [result.data!, ...prev]);
      setTitle("");
      setContent("");
      setBanner({
        type: "success",
        message: result.message || "Announcement published.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Failed to publish announcement.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await deleteAnnouncementAction(deleteTarget.id);
      if (result.success) {
        setAnnouncements((prev) => prev.filter((a) => a.id !== deleteTarget.id));
        setBanner({
          type: "success",
          message: result.message || "Announcement deleted.",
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
        badge="Classroom Broadcasts"
        badgeVariant="navy"
        title="Announcements"
        description="Publish test schedules, project reminders, and classroom notices for students and staff."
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
            Publish Announcement
          </h2>

          <form onSubmit={handlePublish} className="mt-4 space-y-4">
            <Input
              label="Announcement Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Unit Test II Syllabus Reminder"
              error={fieldErrors.title?.[0]}
            />

            <TextareaField
              label="Message Content *"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write clear instructions, dates, and timings..."
              error={fieldErrors.content?.[0]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SelectField
                label="Priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as "NORMAL" | "HIGH" | "URGENT")
                }
                options={PRIORITY_OPTIONS}
              />
              <SelectField
                label="Audience"
                value={targetRole}
                onChange={(e) =>
                  setTargetRole(e.target.value as "ALL" | "STUDENT" | "TEACHER")
                }
                options={TARGET_OPTIONS}
              />
            </div>

            <Button
              type="submit"
              isLoading={isSaving}
              leftIcon={<Plus className="h-4 w-4" />}
              className="w-full"
            >
              Broadcast Notice
            </Button>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-7">
                <Input
                  label="Search notices"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or message..."
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div className="sm:col-span-5">
                <SelectField
                  label="Priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  options={[{ label: "All Priorities", value: "ALL" }, ...PRIORITY_OPTIONS]}
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No announcements found"
              description="Try clearing your search or publish a new notice."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery("");
                setPriorityFilter("ALL");
              }}
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((ann) => (
                <article
                  key={ann.id}
                  className="rounded-2xl border border-[#E6D9D4] bg-white p-5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          ann.priority === "URGENT"
                            ? "terracotta"
                            : ann.priority === "HIGH"
                            ? "warning"
                            : "blue"
                        }
                        size="sm"
                        dot
                      >
                        {ann.priority}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        Audience: {ann.targetRole}
                      </Badge>
                      <span className="text-xs text-[#64748B]">{ann.date}</span>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${ann.title}`}
                      onClick={() => setDeleteTarget(ann)}
                      className="text-[#C62828] hover:bg-rose-50 hover:text-[#C62828]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <h3 className="text-base font-bold text-[#12324D]">{ann.title}</h3>
                  <p className="text-xs sm:text-sm text-[#556579] leading-relaxed">
                    {ann.content}
                  </p>
                  <p className="text-xs text-[#64748B] pt-1">
                    Posted by <strong className="text-[#12324D]">{ann.author}</strong> •{" "}
                    {ann.authorRole}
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
        title="Delete Announcement?"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.title}" from classroom notices?`
            : ""
        }
        confirmLabel="Delete Notice"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

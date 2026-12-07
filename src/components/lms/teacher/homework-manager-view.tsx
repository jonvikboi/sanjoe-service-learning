"use client";

import * as React from "react";
import {
  ClipboardList,
  Clock,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { HomeworkItem } from "@/types";
import {
  deleteTeacherHomeworkAction,
  saveTeacherHomeworkAction,
} from "@/app/actions/lms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { LmsPageHeader } from "@/components/lms/lms-page-header";
import { SelectField, TextareaField } from "@/components/lms/form-fields";
import { StatusBanner } from "@/components/lms/status-banner";
import { ConfirmDialog } from "@/components/lms/confirm-dialog";

const SUBJECT_OPTIONS = [
  { label: "Mathematics", value: "Mathematics" },
  { label: "Science", value: "Science" },
  { label: "English", value: "English" },
  { label: "Kannada (ಕನ್ನಡ)", value: "Kannada (ಕನ್ನಡ)" },
  { label: "Hindi (हिन्दी)", value: "Hindi (हिन्दी)" },
  { label: "Social Science", value: "Social Science" },
];

const CLASS_OPTIONS = [
  { label: "Class 8A", value: "Class 8A" },
  { label: "Class 8B", value: "Class 8B" },
  { label: "Class 9A", value: "Class 9A" },
  { label: "Class 7B", value: "Class 7B" },
];

export function TeacherHomeworkManagerView({
  initialHomework,
}: {
  initialHomework: HomeworkItem[];
}) {
  const [homeworkList, setHomeworkList] = React.useState<HomeworkItem[]>(initialHomework);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [classFilter, setClassFilter] = React.useState("ALL");

  // Form state (exact fields: Title, Description, Subject, Class, Due Date, Attachment)
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [subject, setSubject] = React.useState("Mathematics");
  const [className, setClassName] = React.useState("Class 8A");
  const [dueDate, setDueDate] = React.useState("");
  const [attachment, setAttachment] = React.useState("");

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [deleteTarget, setDeleteTarget] = React.useState<HomeworkItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const filteredHomework = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return homeworkList.filter((hw) => {
      if (classFilter !== "ALL" && hw.grade !== classFilter) return false;
      if (!q) return true;
      return (
        hw.title.toLowerCase().includes(q) ||
        hw.subject.toLowerCase().includes(q) ||
        hw.instructions.toLowerCase().includes(q)
      );
    });
  }, [homeworkList, searchQuery, classFilter]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setSubject("Mathematics");
    setClassName("Class 8A");
    setDueDate("");
    setAttachment("");
    setFieldErrors({});
  };

  const handleEditClick = (hw: HomeworkItem) => {
    setEditingId(hw.id);
    setTitle(hw.title);
    setDescription(hw.instructions);
    setSubject(hw.subject);
    setClassName(hw.grade);
    setDueDate(hw.dueDate);
    setAttachment(hw.attachmentName || (hw.hasAttachment ? "worksheet.pdf" : ""));
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFieldErrors({});

    try {
      const result = await saveTeacherHomeworkAction({
        id: editingId || undefined,
        title,
        description,
        subject,
        className,
        dueDate,
        attachment,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Please check all homework fields.",
        });
        return;
      }

      const saved = result.data;
      setHomeworkList((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      });
      resetForm();
      setBanner({
        type: "success",
        message: result.message || "Homework saved successfully.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Unexpected error while saving homework.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await deleteTeacherHomeworkAction(deleteTarget.id);
      if (result.success) {
        setHomeworkList((prev) => prev.filter((h) => h.id !== deleteTarget.id));
        if (editingId === deleteTarget.id) resetForm();
        setBanner({
          type: "success",
          message: result.message || "Assignment deleted.",
        });
      } else {
        setBanner({
          type: "error",
          message: result.error || "Could not delete assignment.",
        });
      }
      setDeleteTarget(null);
    } catch {
      setBanner({
        type: "error",
        message: "Failed to delete assignment.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Faculty Assignment Studio"
        badgeVariant="navy"
        title="Homework Assignment Manager"
        description="Create new classroom assignments with Zod validation, attach worksheets, and manage active deadlines."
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
        {/* Left: Creation / Edit Form */}
        <section
          aria-label="Homework Authoring Form"
          className="lg:col-span-5 rounded-2xl border border-[#E6D9D4] bg-white p-5 sm:p-6 shadow-xs"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F3]">
            <div>
              <h2 className="text-lg font-bold text-[#12324D]">
                {editingId ? "Edit Homework" : "Create New Homework"}
              </h2>
              <p className="text-xs text-[#64748B]">
                All required fields are validated before publishing.
              </p>
            </div>
            {editingId && (
              <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
                Cancel Edit
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <Input
              label="Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Linear Equations Practice Set 4.3"
              error={fieldErrors.title?.[0]}
            />

            <TextareaField
              label="Description *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide clear problem numbers, page references, and submission instructions..."
              error={fieldErrors.description?.[0]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SelectField
                label="Subject *"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                options={SUBJECT_OPTIONS}
                error={fieldErrors.subject?.[0]}
              />

              <SelectField
                label="Class *"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                options={CLASS_OPTIONS}
                error={fieldErrors.className?.[0]}
              />
            </div>

            <Input
              label="Due Date *"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="e.g., Friday, 4:00 PM or 14 Dec 2026"
              error={fieldErrors.dueDate?.[0]}
            />

            <Input
              label="Attachment (Optional File Name or Link)"
              value={attachment}
              onChange={(e) => setAttachment(e.target.value)}
              placeholder="e.g., chapter4-worksheet.pdf"
              error={fieldErrors.attachment?.[0]}
              helperText="Attach a worksheet filename or resource URL for students."
            />

            <div className="pt-2 flex items-center gap-2.5">
              <Button
                type="submit"
                isLoading={isSaving}
                leftIcon={<Plus className="h-4 w-4" />}
                className="flex-1"
              >
                {editingId ? "Update Assignment" : "Publish Homework"}
              </Button>
            </div>
          </form>
        </section>

        {/* Right: Filterable Assigned Homework List */}
        <section
          aria-label="Assigned Homework List"
          className="lg:col-span-7 space-y-4"
        >
          <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-7">
                <Input
                  label="Search assignments"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, subject, or instructions..."
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div className="sm:col-span-5">
                <SelectField
                  label="Filter by Class"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  options={[{ label: "All Classes", value: "ALL" }, ...CLASS_OPTIONS]}
                />
              </div>
            </div>
          </div>

          {filteredHomework.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No assignments match your filter"
              description="Try clearing the search query or selecting All Classes."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery("");
                setClassFilter("ALL");
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredHomework.map((hw) => (
                <article
                  key={hw.id}
                  className="rounded-2xl border border-[#E6D9D4] bg-white p-5 shadow-xs space-y-3 hover:border-[#2C5D7D]/50 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="terracotta" size="sm">
                          {hw.subject}
                        </Badge>
                        <Badge variant="navy" size="sm">
                          {hw.grade}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-[#12324D] pt-1">
                        {hw.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditClick(hw)}
                        aria-label={`Edit ${hw.title}`}
                        className="h-8 px-2.5"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(hw)}
                        aria-label={`Delete ${hw.title}`}
                        className="h-8 px-2 text-[#C62828] hover:bg-rose-50 hover:text-[#C62828]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#556579] leading-relaxed">
                    {hw.instructions}
                  </p>

                  <div className="pt-3 border-t border-[#FAF7F3] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#C75A4B]">
                        <Clock className="h-3.5 w-3.5" />
                        Due: {hw.dueDate}
                      </span>
                      {hw.hasAttachment && (
                        <span className="inline-flex items-center gap-1 text-[#2C5D7D]">
                          <Paperclip className="h-3.5 w-3.5" />
                          {hw.attachmentName || "Attachment included"}
                        </span>
                      )}
                    </div>

                    <span className="text-[#64748B] font-medium">
                      {hw.submissionCount ?? 0} / {hw.totalStudents ?? 36} submitted
                    </span>
                  </div>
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
        title="Delete Assignment?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" for ${deleteTarget.grade}?`
            : ""
        }
        confirmLabel="Delete Assignment"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

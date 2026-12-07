"use client";

import * as React from "react";
import { BookOpen, Plus, Search, Trash2 } from "lucide-react";
import { NoteItem } from "@/types";
import {
  createTeacherNoteAction,
  deleteTeacherNoteAction,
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

const FILE_TYPE_OPTIONS = [
  { label: "PDF Document", value: "pdf" },
  { label: "Word Document", value: "doc" },
  { label: "Practice Worksheet", value: "sheet" },
];

export function TeacherNotesManagerView({
  initialNotes,
}: {
  initialNotes: NoteItem[];
}) {
  const [notes, setNotes] = React.useState<NoteItem[]>(initialNotes);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [subjectFilter, setSubjectFilter] = React.useState("ALL");

  const [title, setTitle] = React.useState("");
  const [subject, setSubject] = React.useState("Mathematics");
  const [chapter, setChapter] = React.useState("");
  const [grade, setGrade] = React.useState("Class 8A");
  const [fileSize, setFileSize] = React.useState("1.2 MB");
  const [fileType, setFileType] = React.useState<"pdf" | "doc" | "sheet">("pdf");
  const [summary, setSummary] = React.useState("");

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [deleteTarget, setDeleteTarget] = React.useState<NoteItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (subjectFilter !== "ALL" && n.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.chapter.toLowerCase().includes(q) ||
        n.grade.toLowerCase().includes(q)
      );
    });
  }, [notes, searchQuery, subjectFilter]);

  const handlePublishNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFieldErrors({});
    try {
      const result = await createTeacherNoteAction({
        title,
        subject,
        chapter,
        grade,
        fileSize,
        fileType,
        summary,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Please check all note fields.",
        });
        return;
      }

      setNotes((prev) => [result.data!, ...prev]);
      setTitle("");
      setChapter("");
      setSummary("");
      setBanner({
        type: "success",
        message: result.message || "Study note uploaded.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Failed to upload note.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await deleteTeacherNoteAction(deleteTarget.id);
      if (result.success) {
        setNotes((prev) => prev.filter((n) => n.id !== deleteTarget.id));
        setBanner({
          type: "success",
          message: result.message || "Note deleted.",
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
        badge="Faculty Materials"
        badgeVariant="navy"
        title="Notes Repository"
        description="Upload chapter PDFs, formula sheets, and revision worksheets for your assigned classes."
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
            Upload Study Note
          </h2>

          <form onSubmit={handlePublishNote} className="mt-4 space-y-4">
            <Input
              label="Note Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 6 — Squares & Square Roots Summary"
              error={fieldErrors.title?.[0]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SelectField
                label="Subject *"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                options={SUBJECT_OPTIONS}
                error={fieldErrors.subject?.[0]}
              />

              <Input
                label="Chapter / Unit *"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                placeholder="e.g., Chapter 6"
                error={fieldErrors.chapter?.[0]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Class *"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="Class 8A"
                error={fieldErrors.grade?.[0]}
              />
              <SelectField
                label="Format"
                value={fileType}
                onChange={(e) =>
                  setFileType(e.target.value as "pdf" | "doc" | "sheet")
                }
                options={FILE_TYPE_OPTIONS}
              />
              <Input
                label="File Size *"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                placeholder="1.2 MB"
                error={fieldErrors.fileSize?.[0]}
              />
            </div>

            <TextareaField
              label="Summary for Students *"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Key formulas and concepts covered in this file..."
              error={fieldErrors.summary?.[0]}
            />

            <Button
              type="submit"
              isLoading={isSaving}
              leftIcon={<Plus className="h-4 w-4" />}
              className="w-full"
            >
              Publish Note
            </Button>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-7">
                <Input
                  label="Search repository"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, chapter, or class..."
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div className="sm:col-span-5">
                <SelectField
                  label="Filter Subject"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  options={[{ label: "All Subjects", value: "ALL" }, ...SUBJECT_OPTIONS]}
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No notes found"
              description="Adjust your subject filter or upload a new chapter note."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery("");
                setSubjectFilter("ALL");
              }}
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((note) => (
                <article
                  key={note.id}
                  className="rounded-2xl border border-[#E6D9D4] bg-white p-5 shadow-xs flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="terracotta" size="sm">
                        {note.subject}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        {note.chapter}
                      </Badge>
                      <Badge variant="blue" size="sm">
                        {note.grade}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-[#12324D]">
                      {note.title}
                    </h3>
                    {note.summary && (
                      <p className="text-xs text-[#556579] leading-relaxed">
                        {note.summary}
                      </p>
                    )}
                    <p className="text-xs text-[#64748B]">
                      {note.fileSize} • {note.uploadedAt} • {note.downloadsCount} downloads
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Delete ${note.title}`}
                    onClick={() => setDeleteTarget(note)}
                    className="text-[#C62828] hover:bg-rose-50 hover:text-[#C62828] shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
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
        title="Delete Study Note?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from the shared student notes repository?`
            : ""
        }
        confirmLabel="Delete Note"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

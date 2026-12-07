"use client";

import * as React from "react";
import { BookOpen, Download, Search, User } from "lucide-react";
import { NoteItem } from "@/types";
import { ResourceCard } from "@/components/ui/resource-card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { LmsPageHeader } from "@/components/lms/lms-page-header";
import { SelectField } from "@/components/lms/form-fields";
import { StatusBanner } from "@/components/lms/status-banner";

export function StudentNotesView({
  initialNotes,
  initialSubject = "ALL",
}: {
  initialNotes: NoteItem[];
  initialSubject?: string;
}) {
  const [notes, setNotes] = React.useState<NoteItem[]>(initialNotes);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedSubject, setSelectedSubject] = React.useState(initialSubject);
  const [previewNote, setPreviewNote] = React.useState<NoteItem | null>(null);
  const [bannerMessage, setBannerMessage] = React.useState<string | null>(null);

  const subjectOptions = React.useMemo(() => {
    const unique = Array.from(new Set(notes.map((n) => n.subject)));
    return [
      { label: "All Subjects", value: "ALL" },
      ...unique.map((s) => ({ label: s, value: s })),
    ];
  }, [notes]);

  const filteredNotes = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (selectedSubject !== "ALL" && note.subject !== selectedSubject) {
        return false;
      }
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.subject.toLowerCase().includes(q) ||
        note.chapter.toLowerCase().includes(q) ||
        note.teacherName.toLowerCase().includes(q)
      );
    });
  }, [notes, searchQuery, selectedSubject]);

  const handleDownload = (note: NoteItem) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === note.id ? { ...n, downloadsCount: n.downloadsCount + 1 } : n
      )
    );
    setBannerMessage(`Prepared "${note.title}" (${note.fileSize}) for download.`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Study Repository"
        title="Class Notes & Worksheets"
        description="Browse, preview, and download teacher-uploaded chapter notes, formula sheets, and revision guides."
        backHref="/student/dashboard"
      />

      {bannerMessage && (
        <StatusBanner
          type="success"
          message={bannerMessage}
          onDismiss={() => setBannerMessage(null)}
        />
      )}

      {/* Search & Subject Filter */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7">
            <Input
              label="Search notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, chapter, or teacher..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="md:col-span-4">
            <SelectField
              label="Filter by Subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              options={subjectOptions}
            />
          </div>
          <div className="md:col-span-1">
            {(searchQuery || selectedSubject !== "ALL") && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-11 w-full"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSubject("ALL");
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No notes match your filter"
          description="Try selecting a different subject or clearing your search terms."
          actionLabel="Show All Notes"
          onAction={() => {
            setSearchQuery("");
            setSelectedSubject("ALL");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredNotes.map((note) => (
            <ResourceCard
              key={note.id}
              title={note.title}
              subject={note.subject}
              chapter={note.chapter}
              grade={note.grade}
              fileType={note.fileType || "pdf"}
              fileSize={note.fileSize}
              teacherName={note.teacherName}
              uploadedAt={note.uploadedAt}
              downloadsCount={note.downloadsCount}
              onPreview={() => setPreviewNote(note)}
              onDownload={() => handleDownload(note)}
            />
          ))}
        </div>
      )}

      {/* Note Preview Modal */}
      <Dialog
        open={Boolean(previewNote)}
        onOpenChange={(open) => {
          if (!open) setPreviewNote(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {previewNote && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="terracotta" size="sm">
                    {previewNote.subject}
                  </Badge>
                  <Badge variant="outline" size="sm">
                    {previewNote.chapter}
                  </Badge>
                  <Badge variant="blue" size="sm">
                    {previewNote.grade}
                  </Badge>
                </div>
                <DialogTitle className="pt-2">{previewNote.title}</DialogTitle>
                <DialogDescription className="flex items-center gap-2 pt-1">
                  <User className="h-3.5 w-3.5" />
                  <span>
                    Uploaded by {previewNote.teacherName} • {previewNote.uploadedAt}
                  </span>
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-[#E6D9D4] bg-[#FAF7F3] p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#12324D]">
                    Chapter Summary &amp; Highlights
                  </p>
                  <p className="text-sm text-[#1F2328] leading-relaxed">
                    {previewNote.summary ||
                      "Teacher-verified study material prepared for Sanjoe Sadan Convent School students."}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#64748B] px-1">
                  <span>File Size: {previewNote.fileSize}</span>
                  <span>{previewNote.downloadsCount} student downloads</span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPreviewNote(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={() => {
                    handleDownload(previewNote);
                    setPreviewNote(null);
                  }}
                >
                  Download Note
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

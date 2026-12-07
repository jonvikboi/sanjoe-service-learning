"use client";

import * as React from "react";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Paperclip,
  Search,
  Upload,
} from "lucide-react";
import { HomeworkItem } from "@/types";
import { submitHomeworkAction } from "@/app/actions/lms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { StatusBanner } from "@/components/lms/status-banner";
import { TextareaField } from "@/components/lms/form-fields";
import { cn } from "@/lib/utils";

type HomeworkTab = "ALL" | "PENDING" | "SUBMITTED" | "OVERDUE";

export function StudentHomeworkView({
  initialHomework,
}: {
  initialHomework: HomeworkItem[];
}) {
  const [homeworkList, setHomeworkList] = React.useState<HomeworkItem[]>(initialHomework);
  const [activeTab, setActiveTab] = React.useState<HomeworkTab>("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  const [submitTarget, setSubmitTarget] = React.useState<HomeworkItem | null>(null);
  const [submissionLink, setSubmissionLink] = React.useState("");
  const [attachmentName, setAttachmentName] = React.useState("");
  const [studentNote, setStudentNote] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const counts = React.useMemo(() => {
    return {
      ALL: homeworkList.length,
      PENDING: homeworkList.filter((h) => !h.status || h.status === "PENDING").length,
      SUBMITTED: homeworkList.filter(
        (h) => h.status === "SUBMITTED" || h.status === "REVIEWED" || h.status === "LATE"
      ).length,
      OVERDUE: homeworkList.filter((h) => h.status === "OVERDUE").length,
    };
  }, [homeworkList]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return homeworkList.filter((hw) => {
      if (activeTab === "PENDING" && hw.status && hw.status !== "PENDING") return false;
      if (
        activeTab === "SUBMITTED" &&
        hw.status !== "SUBMITTED" &&
        hw.status !== "REVIEWED" &&
        hw.status !== "LATE"
      ) {
        return false;
      }
      if (activeTab === "OVERDUE" && hw.status !== "OVERDUE") return false;

      if (!q) return true;
      return (
        hw.title.toLowerCase().includes(q) ||
        hw.subject.toLowerCase().includes(q) ||
        hw.teacherName.toLowerCase().includes(q)
      );
    });
  }, [homeworkList, activeTab, searchQuery]);

  const openSubmitModal = (hw: HomeworkItem) => {
    setSubmitTarget(hw);
    setSubmissionLink(hw.submissionLink || "");
    setAttachmentName(hw.attachmentName || "");
    setStudentNote("");
    setFieldErrors({});
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitTarget) return;

    setIsSubmitting(true);
    setFieldErrors({});
    try {
      const result = await submitHomeworkAction({
        homeworkId: submitTarget.id,
        submissionLink,
        attachmentName,
        studentNote,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Failed to submit homework.",
        });
        return;
      }

      const updated = result.data;
      setHomeworkList((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSubmitTarget(null);
      setBanner({
        type: "success",
        message: result.message || "Homework submitted successfully!",
      });
    } catch {
      setBanner({
        type: "error",
        message: "An unexpected error occurred while submitting homework.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs: { key: HomeworkTab; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: counts.ALL },
    { key: "PENDING", label: "Pending", count: counts.PENDING },
    { key: "SUBMITTED", label: "Submitted", count: counts.SUBMITTED },
    { key: "OVERDUE", label: "Overdue", count: counts.OVERDUE },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Assignments & Deadlines"
        title="Homework Hub"
        description="Track pending tasks, inspect teacher instructions, and upload your completed homework links or files."
        backHref="/student/dashboard"
      />

      {banner && (
        <StatusBanner
          type={banner.type}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Filter Tabs + Search */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Homework status filter"
          className="flex flex-wrap items-center gap-2"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                  isActive
                    ? "bg-[#12324D] text-white shadow-xs"
                    : "bg-[#FAF7F3] text-[#12324D] hover:bg-[#F8DDD9]/70"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-md text-[10px]",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#12324D] border border-[#E6D9D4]"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-80">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search homework or subject..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {/* Homework List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No homework in this view"
          description="Try switching status tabs or clearing your search input."
          actionLabel="View All Assignments"
          onAction={() => {
            setActiveTab("ALL");
            setSearchQuery("");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((hw) => {
            const status = hw.status || "PENDING";
            const isDone =
              status === "SUBMITTED" || status === "REVIEWED" || status === "LATE";

            return (
              <article
                key={hw.id}
                className="rounded-2xl border border-[#E6D9D4] bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 hover:border-[#C75A4B]/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="blue" size="sm">
                        {hw.subject}
                      </Badge>
                      <span className="text-xs text-[#64748B]">{hw.teacherName}</span>
                    </div>

                    <Badge
                      variant={
                        status === "REVIEWED"
                          ? "success"
                          : status === "SUBMITTED"
                          ? "blue"
                          : status === "OVERDUE"
                          ? "terracotta"
                          : "warning"
                      }
                      size="sm"
                      dot
                    >
                      {status}
                    </Badge>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#12324D] leading-snug">
                    {hw.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#556579] leading-relaxed">
                    {hw.instructions}
                  </p>

                  {hw.submissionLink && (
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        Submitted: {hw.attachmentName || hw.submissionLink}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#FAF7F3] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-semibold",
                        status === "OVERDUE" ? "text-[#C62828]" : "text-[#C75A4B]"
                      )}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      <span>{hw.dueDate}</span>
                    </span>
                    {hw.hasAttachment && (
                      <span className="inline-flex items-center gap-1 text-[#64748B]">
                        <Paperclip className="h-3.5 w-3.5" />
                        <span>Worksheet</span>
                      </span>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={isDone ? "outline" : "default"}
                    leftIcon={<Upload className="h-3.5 w-3.5" />}
                    onClick={() => openSubmitModal(hw)}
                  >
                    {isDone ? "Update Submission" : "Submit Homework"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Interactive Submit Homework Modal */}
      <Dialog
        open={Boolean(submitTarget)}
        onOpenChange={(open) => {
          if (!open) setSubmitTarget(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {submitTarget && (
            <>
              <DialogHeader>
                <Badge variant="terracotta" size="sm" className="w-fit">
                  {submitTarget.subject}
                </Badge>
                <DialogTitle className="pt-1">Submit Homework</DialogTitle>
                <DialogDescription>{submitTarget.title}</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmitHomework} className="mt-4 space-y-4">
                <Input
                  label="Submission File Link or Reference *"
                  value={submissionLink}
                  onChange={(e) => setSubmissionLink(e.target.value)}
                  placeholder="e.g., https://drive.sanjoe.edu/ananya/hw4.pdf"
                  error={fieldErrors.submissionLink?.[0]}
                  helperText="Paste a Google Drive link or enter your scanned notebook PDF filename."
                />

                <Input
                  label="Selected File Name (Optional)"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAttachmentName(file.name);
                      if (!submissionLink) setSubmissionLink(file.name);
                    }
                  }}
                  helperText={
                    attachmentName
                      ? `Attached: ${attachmentName}`
                      : "Optional PDF or image scan from your device."
                  }
                />

                <TextareaField
                  label="Note to Teacher (Optional)"
                  value={studentNote}
                  onChange={(e) => setStudentNote(e.target.value)}
                  placeholder="Any question or comment for your teacher..."
                  error={fieldErrors.studentNote?.[0]}
                />

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSubmitTarget(null)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" isLoading={isSubmitting}>
                    Confirm Submission
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

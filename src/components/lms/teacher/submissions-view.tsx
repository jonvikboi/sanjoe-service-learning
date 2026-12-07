"use client";

import * as React from "react";
import { CheckSquare, FileText, Search } from "lucide-react";
import { HomeworkItem, SubmissionItem } from "@/types";
import { gradeSubmissionAction } from "@/app/actions/lms";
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
import { SelectField, TextareaField } from "@/components/lms/form-fields";
import { StatusBanner } from "@/components/lms/status-banner";

export function TeacherSubmissionsView({
  initialSubmissions,
  assignments,
  initialClassFilter = "ALL",
  initialAssignmentFilter = "ALL",
}: {
  initialSubmissions: SubmissionItem[];
  assignments: HomeworkItem[];
  initialClassFilter?: string;
  initialAssignmentFilter?: string;
}) {
  const [submissions, setSubmissions] = React.useState<SubmissionItem[]>(initialSubmissions);
  const [classFilter, setClassFilter] = React.useState(initialClassFilter);
  const [assignmentFilter, setAssignmentFilter] = React.useState(initialAssignmentFilter);
  const [searchQuery, setSearchQuery] = React.useState("");

  const [gradingItem, setGradingItem] = React.useState<SubmissionItem | null>(null);
  const [gradeScore, setGradeScore] = React.useState("");
  const [feedback, setFeedback] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const classOptions = React.useMemo(() => {
    const classes = Array.from(
      new Set(submissions.map((s) => s.className || "Class 8A"))
    );
    return [
      { label: "All Classes", value: "ALL" },
      ...classes.map((c) => ({ label: c, value: c })),
    ];
  }, [submissions]);

  const assignmentOptions = React.useMemo(() => {
    return [
      { label: "All Assignments", value: "ALL" },
      ...assignments.map((a) => ({ label: a.title, value: a.id })),
    ];
  }, [assignments]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (classFilter !== "ALL" && (sub.className || "Class 8A") !== classFilter) {
        return false;
      }
      if (assignmentFilter !== "ALL" && sub.homeworkId !== assignmentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        sub.studentName.toLowerCase().includes(q) ||
        sub.studentRoll.toLowerCase().includes(q) ||
        sub.homeworkTitle.toLowerCase().includes(q)
      );
    });
  }, [submissions, classFilter, assignmentFilter, searchQuery]);

  const openGradeModal = (sub: SubmissionItem) => {
    setGradingItem(sub);
    setGradeScore(sub.gradeScore || "");
    setFeedback(sub.feedback || "");
    setFieldErrors({});
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingItem) return;

    setIsSaving(true);
    setFieldErrors({});
    try {
      const result = await gradeSubmissionAction({
        submissionId: gradingItem.id,
        gradeScore,
        feedback,
        status: "REVIEWED",
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Could not save grade.",
        });
        return;
      }

      const updated = result.data;
      setSubmissions((prev) =>
        prev.map((s) => (s.id === updated.id ? updated : s))
      );
      setGradingItem(null);
      setBanner({
        type: "success",
        message: result.message || "Grade and feedback saved.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Failed to save submission grade.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusLabel = (status: SubmissionItem["status"]) => {
    if (status === "REVIEWED") return "Graded";
    if (status === "LATE") return "Late";
    return "Submitted";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Grading & Review Console"
        badgeVariant="navy"
        title="Student Submissions"
        description="Filter student uploads by class and assignment, inspect status, and enter scores with written feedback."
        backHref="/teacher/dashboard"
      />

      {banner && (
        <StatusBanner
          type={banner.type}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <Input
              label="Search student or roll no."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g., Ananya or 8A-14..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="md:col-span-3">
            <SelectField
              label="Class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              options={classOptions}
            />
          </div>
          <div className="md:col-span-5">
            <SelectField
              label="Assignment"
              value={assignmentFilter}
              onChange={(e) => setAssignmentFilter(e.target.value)}
              options={assignmentOptions}
            />
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No submissions match these filters"
          description="Try choosing All Classes or All Assignments to review all received work."
          actionLabel="Reset Filters"
          onAction={() => {
            setClassFilter("ALL");
            setAssignmentFilter("ALL");
            setSearchQuery("");
          }}
        />
      ) : (
        <div className="rounded-2xl border border-[#E6D9D4] bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6D9D4] bg-[#FAF7F3] text-[11px] font-bold uppercase tracking-wider text-[#12324D]">
                  <th className="px-4 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Class</th>
                  <th className="px-4 py-3.5">Assignment</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Score</th>
                  <th className="px-4 py-3.5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF7F3] text-xs sm:text-sm">
                {filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#FAF7F3]/60 transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#12324D]">{sub.studentName}</p>
                      <p className="text-xs text-[#64748B]">Roll: {sub.studentRoll}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#2C5D7D]">
                      {sub.className || "Class 8A"}
                    </td>
                    <td className="px-4 py-3.5 max-w-[220px]">
                      <p className="font-medium text-[#12324D] truncate">
                        {sub.homeworkTitle}
                      </p>
                      {sub.fileUrl && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          <FileText className="h-3 w-3" />
                          Attached PDF
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B]">
                      {sub.submittedAt}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          sub.status === "REVIEWED"
                            ? "success"
                            : sub.status === "LATE"
                            ? "warning"
                            : "blue"
                        }
                        size="sm"
                        dot
                      >
                        {getStatusLabel(sub.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-[#12324D]">
                      {sub.gradeScore || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant={sub.status === "REVIEWED" ? "outline" : "default"}
                        onClick={() => openGradeModal(sub)}
                      >
                        {sub.status === "REVIEWED" ? "Edit Grade" : "Grade Work"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grading Modal */}
      <Dialog
        open={Boolean(gradingItem)}
        onOpenChange={(open) => {
          if (!open) setGradingItem(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {gradingItem && (
            <>
              <DialogHeader>
                <Badge variant="navy" size="sm" className="w-fit">
                  {gradingItem.studentRoll} • {gradingItem.className || "Class 8A"}
                </Badge>
                <DialogTitle className="pt-2">
                  Grade {gradingItem.studentName}&apos;s Work
                </DialogTitle>
                <DialogDescription>{gradingItem.homeworkTitle}</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSaveGrade} className="mt-4 space-y-4">
                <Input
                  label="Score / Marks *"
                  value={gradeScore}
                  onChange={(e) => setGradeScore(e.target.value)}
                  placeholder="e.g., 18 / 20"
                  error={fieldErrors.gradeScore?.[0]}
                />

                <TextareaField
                  label="Teacher Feedback *"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Write encouraging and specific feedback for the student..."
                  error={fieldErrors.feedback?.[0]}
                />

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setGradingItem(null)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" isLoading={isSaving}>
                    Save Grade &amp; Mark Graded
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

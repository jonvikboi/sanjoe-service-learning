"use client";

import * as React from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
} from "lucide-react";
import { StudyTaskItem } from "@/types";
import {
  createStudyTaskAction,
  deleteStudyTaskAction,
  toggleStudyTaskAction,
} from "@/app/actions/lms";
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
import { SelectField } from "@/components/lms/form-fields";
import { StatusBanner } from "@/components/lms/status-banner";
import { cn } from "@/lib/utils";

const SUBJECT_OPTIONS = [
  { label: "Mathematics", value: "Mathematics" },
  { label: "Science", value: "Science" },
  { label: "English", value: "English" },
  { label: "Kannada (ಕನ್ನಡ)", value: "Kannada" },
  { label: "Hindi (हिन्दी)", value: "Hindi" },
  { label: "Social Science", value: "Social Science" },
];

const PRIORITY_OPTIONS = [
  { label: "High Priority", value: "HIGH" },
  { label: "Medium Priority", value: "MEDIUM" },
  { label: "Low Priority", value: "LOW" },
];

export function StudentPlannerView({
  initialTasks,
}: {
  initialTasks: StudyTaskItem[];
}) {
  const [tasks, setTasks] = React.useState<StudyTaskItem[]>(initialTasks);
  const [filterPriority, setFilterPriority] = React.useState<string>("ALL");
  const [modalOpen, setModalOpen] = React.useState(false);

  const [subject, setSubject] = React.useState("Mathematics");
  const [topic, setTopic] = React.useState("");
  const [scheduledDate, setScheduledDate] = React.useState("Today");
  const [durationMinutes, setDurationMinutes] = React.useState("30");
  const [priority, setPriority] = React.useState<"LOW" | "MEDIUM" | "HIGH">("HIGH");
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isSaving, setIsSaving] = React.useState(false);

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalMinutes = tasks
    .filter((t) => !t.completed)
    .reduce((acc, t) => acc + t.durationMinutes, 0);

  const visibleTasks = React.useMemo(() => {
    if (filterPriority === "ALL") return tasks;
    return tasks.filter((t) => (t.priority || "MEDIUM") === filterPriority);
  }, [tasks, filterPriority]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFieldErrors({});

    try {
      const result = await createStudyTaskAction({
        subject,
        topic,
        scheduledDate,
        durationMinutes: Number(durationMinutes),
        priority,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || "Could not create study task.",
        });
        return;
      }

      setTasks((prev) => [result.data!, ...prev]);
      setTopic("");
      setDurationMinutes("30");
      setModalOpen(false);
      setBanner({
        type: "success",
        message: result.message || "Study task added.",
      });
    } catch {
      setBanner({
        type: "error",
        message: "Failed to save study task.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (taskId: string) => {
    const result = await toggleStudyTaskAction(taskId);
    if (result.success && result.data) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? result.data! : t))
      );
      setBanner({
        type: "success",
        message: result.message || "Task updated.",
      });
    }
  };

  const handleDelete = async (taskId: string) => {
    const result = await deleteStudyTaskAction(taskId);
    if (result.success) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setBanner({
        type: "success",
        message: result.message || "Task removed.",
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Deterministic Study Planner"
        title="Study Schedule & Task Planner"
        description="Organize daily revision goals, prioritize upcoming chapters, and track completed study sessions."
        backHref="/student/dashboard"
        actions={
          <Button
            type="button"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setFieldErrors({});
              setModalOpen(true);
            }}
          >
            Add Study Task
          </Button>
        }
      />

      {banner && (
        <StatusBanner
          type={banner.type}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Total Tasks
          </p>
          <p className="mt-1 text-2xl font-bold text-[#12324D]">{tasks.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Completed
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {completedCount} / {tasks.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Remaining Study Time
          </p>
          <p className="mt-1 text-2xl font-bold text-[#C75A4B]">{totalMinutes} mins</p>
        </div>
      </div>

      {/* Priority Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "HIGH", "MEDIUM", "LOW"].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setFilterPriority(p)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                filterPriority === p
                  ? "bg-[#12324D] text-white"
                  : "bg-[#FAF7F3] text-[#12324D] hover:bg-[#F8DDD9]"
              )}
            >
              {p === "ALL" ? "All Priorities" : `${p} Priority`}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      {visibleTasks.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No study tasks scheduled"
          description="Add a new revision session or adjust your priority filter."
          actionLabel="Add Study Task"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {visibleTasks.map((task) => {
            const p = task.priority || "MEDIUM";
            return (
              <div
                key={task.id}
                className={cn(
                  "rounded-2xl border bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all",
                  task.completed
                    ? "border-[#E6D9D4] opacity-80 bg-[#FAF7F3]/70"
                    : "border-[#E6D9D4] hover:border-[#C75A4B]/50"
                )}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggle(task.id)}
                    aria-label={
                      task.completed
                        ? `Mark "${task.topic}" incomplete`
                        : `Mark "${task.topic}" complete`
                    }
                    className="mt-0.5 cursor-pointer text-[#12324D] hover:text-[#C75A4B]"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-[#94A3B8]" />
                    )}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="blue" size="sm">
                        {task.subject}
                      </Badge>
                      <Badge
                        variant={
                          p === "HIGH"
                            ? "terracotta"
                            : p === "MEDIUM"
                            ? "warning"
                            : "outline"
                        }
                        size="sm"
                      >
                        {p} Priority
                      </Badge>
                    </div>
                    <h3
                      className={cn(
                        "text-sm sm:text-base font-semibold",
                        task.completed
                          ? "line-through text-[#64748B]"
                          : "text-[#12324D]"
                      )}
                    >
                      {task.topic}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-[#C75A4B]" />
                        {task.scheduledDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#2C5D7D]" />
                        {task.durationMinutes} mins
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Button
                    type="button"
                    size="sm"
                    variant={task.completed ? "outline" : "navy"}
                    onClick={() => handleToggle(task.id)}
                  >
                    {task.completed ? "Reopen" : "Mark Done"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete task ${task.topic}`}
                    onClick={() => handleDelete(task.id)}
                    className="text-[#C62828] hover:bg-rose-50 hover:text-[#C62828]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Task Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Study Task</DialogTitle>
            <DialogDescription>
              Plan a focused study block with subject, duration, and priority.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddTask} className="mt-4 space-y-4">
            <SelectField
              label="Subject *"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              options={SUBJECT_OPTIONS}
              error={fieldErrors.subject?.[0]}
            />

            <Input
              label="Study Topic or Chapter *"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Revise Linear Equations Exercise 4.2"
              error={fieldErrors.topic?.[0]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Target Date *"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                placeholder="e.g., Today, Tomorrow, 12 Dec"
                error={fieldErrors.scheduledDate?.[0]}
              />

              <Input
                label="Duration (Minutes) *"
                type="number"
                min={5}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                error={fieldErrors.durationMinutes?.[0]}
              />
            </div>

            <SelectField
              label="Priority Level *"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as "LOW" | "MEDIUM" | "HIGH")
              }
              options={PRIORITY_OPTIONS}
              error={fieldErrors.priority?.[0]}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSaving}>
                Add to Planner
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

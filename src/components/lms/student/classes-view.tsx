"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Search,
  User,
  ArrowUpRight,
} from "lucide-react";
import { EnrolledClassItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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

export function StudentClassesView({
  initialClasses,
}: {
  initialClasses: EnrolledClassItem[];
}) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedClass, setSelectedClass] = React.useState<EnrolledClassItem | null>(null);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return initialClasses;
    return initialClasses.filter(
      (c) =>
        c.subject.toLowerCase().includes(q) ||
        c.teacherName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [initialClasses, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Class 8 • Section A"
        title="My Enrolled Classes"
        description="View your active subject schedule, classroom teachers, syllabus completion, and direct links to chapter notes."
        backHref="/student/dashboard"
      />

      {/* Search bar */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:max-w-md">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by subject, teacher, or code..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="text-xs text-[#64748B]">
          Showing <strong className="text-[#12324D]">{filtered.length}</strong> enrolled subjects
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching classes found"
          description="Try clearing your search query to see all your enrolled subjects."
          actionLabel="Reset Search"
          onAction={() => setSearchQuery("")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((cls) => (
            <Card key={cls.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" size="sm">
                    {cls.code}
                  </Badge>
                  <Badge variant="pink" size="sm">
                    {cls.scheduleDays}
                  </Badge>
                </div>
                <CardTitle className="mt-3 text-lg">{cls.subject}</CardTitle>
                <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-1">
                  <User className="h-3.5 w-3.5 text-[#2C5D7D]" />
                  <span>{cls.teacherName}</span>
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-1.5 rounded-xl bg-[#FAF7F3] p-3 border border-[#E6D9D4]/70 text-xs text-[#1F2328]">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[#C75A4B] shrink-0" />
                    <span>{cls.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#2C5D7D] shrink-0" />
                    <span>{cls.room}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#12324D] mb-1.5">
                    <span>Syllabus Progress</span>
                    <span className="text-[#C75A4B]">{cls.syllabusProgress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#E6D9D4] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${cls.syllabusProgress}%`,
                        backgroundColor: cls.color,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#64748B] line-clamp-1">
                    Next: <span className="text-[#12324D] font-medium">{cls.nextTopic}</span>
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-4 border-t border-[#FAF7F3] flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedClass(cls)}
                >
                  Class Details
                </Button>
                <Link
                  href={`/student/notes?subject=${encodeURIComponent(cls.subject)}`}
                  className={buttonStyles({ variant: "navy", size: "sm" })}
                >
                  <span>Notes ({cls.resourcesCount})</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Class Detail Modal */}
      <Dialog
        open={Boolean(selectedClass)}
        onOpenChange={(open) => {
          if (!open) setSelectedClass(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {selectedClass && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="terracotta" size="sm">
                    {selectedClass.code}
                  </Badge>
                  <Badge variant="blue" size="sm">
                    {selectedClass.grade} • {selectedClass.section}
                  </Badge>
                </div>
                <DialogTitle className="pt-2">{selectedClass.subject}</DialogTitle>
                <DialogDescription>
                  Faculty: {selectedClass.teacherName} ({selectedClass.teacherEmail})
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#E6D9D4] bg-[#FAF7F3] p-4 text-xs">
                  <div className="space-y-1">
                    <p className="font-bold uppercase tracking-wider text-[#64748B]">Schedule</p>
                    <p className="font-semibold text-[#12324D] flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#C75A4B]" />
                      {selectedClass.scheduleDays}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold uppercase tracking-wider text-[#64748B]">Timing &amp; Room</p>
                    <p className="font-semibold text-[#12324D]">
                      {selectedClass.timeSlot} • {selectedClass.room}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E6D9D4] p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2C5D7D]">
                    Upcoming Classroom Topic
                  </p>
                  <p className="text-sm font-medium text-[#12324D] flex items-start gap-2">
                    <BookOpen className="h-4 w-4 text-[#C75A4B] shrink-0 mt-0.5" />
                    <span>{selectedClass.nextTopic}</span>
                  </p>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedClass(null)}
                >
                  Close
                </Button>
                <Link
                  href={`/student/notes?subject=${encodeURIComponent(selectedClass.subject)}`}
                  className={buttonStyles({ size: "sm" })}
                >
                  Open Subject Notes
                </Link>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import * as React from "react";
import { AdminStudentRecord } from "@/types";
import {
  deleteAdminStudentAction,
  saveAdminStudentAction,
} from "@/app/actions/lms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DialogFooter } from "@/components/ui/dialog";
import {
  AdminFormRenderProps,
  AdminManagementShell,
} from "@/components/lms/admin-crud-shell";
import { SelectField } from "@/components/lms/form-fields";

function StudentForm({
  editingItem,
  fieldErrors,
  isPending,
  onCancel,
  onSubmitPayload,
}: AdminFormRenderProps<AdminStudentRecord>) {
  const [name, setName] = React.useState(editingItem?.name || "");
  const [email, setEmail] = React.useState(editingItem?.email || "");
  const [rollNumber, setRollNumber] = React.useState(editingItem?.rollNumber || "");
  const [grade, setGrade] = React.useState(editingItem?.grade || "Class 8");
  const [section, setSection] = React.useState(editingItem?.section || "Section A");
  const [guardianName, setGuardianName] = React.useState(
    editingItem?.guardianName || ""
  );
  const [status, setStatus] = React.useState<"ACTIVE" | "INACTIVE">(
    editingItem?.status || "ACTIVE"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitPayload({
      name,
      email,
      rollNumber,
      grade,
      section,
      guardianName,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Full Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Aarav Sharma"
          error={fieldErrors.name?.[0]}
        />
        <Input
          label="Roll Number *"
          value={rollNumber}
          onChange={(e) => setRollNumber(e.target.value)}
          placeholder="e.g., 8A-25"
          error={fieldErrors.rollNumber?.[0]}
        />
      </div>

      <Input
        label="School Email *"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="aarav.s@sanjoe.edu"
        error={fieldErrors.email?.[0]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SelectField
          label="Grade *"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          options={[
            { label: "Class 6", value: "Class 6" },
            { label: "Class 7", value: "Class 7" },
            { label: "Class 8", value: "Class 8" },
            { label: "Class 9", value: "Class 9" },
            { label: "Class 10", value: "Class 10" },
          ]}
          error={fieldErrors.grade?.[0]}
        />
        <SelectField
          label="Section *"
          value={section}
          onChange={(e) => setSection(e.target.value)}
          options={[
            { label: "Section A", value: "Section A" },
            { label: "Section B", value: "Section B" },
          ]}
          error={fieldErrors.section?.[0]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Parent / Guardian Name *"
          value={guardianName}
          onChange={(e) => setGuardianName(e.target.value)}
          placeholder="Guardian full name"
          error={fieldErrors.guardianName?.[0]}
        />
        <SelectField
          label="Enrollment Status *"
          value={status}
          onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
          options={[
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
          ]}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {editingItem ? "Update Student" : "Enroll Student"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminStudentsView({
  initialStudents,
}: {
  initialStudents: AdminStudentRecord[];
}) {
  return (
    <AdminManagementShell<AdminStudentRecord>
      badge="Administration • Students"
      title="Students Directory"
      description="Manage student enrollments, roll numbers, class sections, and guardian records across Grades 6–10."
      entityLabel="Student"
      initialItems={initialStudents}
      searchPlaceholder="Search by name, roll number, or email..."
      matchesSearch={(row, q) =>
        row.name.toLowerCase().includes(q) ||
        row.rollNumber.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q)
      }
      getItemTitle={(row) => `${row.name} (${row.rollNumber})`}
      columns={[
        {
          key: "name",
          header: "Student",
          render: (row) => (
            <div>
              <p className="font-bold text-[#12324D]">{row.name}</p>
              <p className="text-xs text-[#64748B]">{row.email}</p>
            </div>
          ),
        },
        {
          key: "roll",
          header: "Roll No.",
          render: (row) => (
            <Badge variant="outline" size="sm">
              {row.rollNumber}
            </Badge>
          ),
        },
        {
          key: "class",
          header: "Class & Section",
          render: (row) => (
            <span className="font-medium text-[#12324D]">
              {row.grade} • {row.section}
            </span>
          ),
        },
        {
          key: "attendance",
          header: "Attendance",
          render: (row) => (
            <span className="text-xs font-semibold text-[#2C5D7D]">
              {row.attendanceRate}%
            </span>
          ),
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (
            <Badge
              variant={row.status === "ACTIVE" ? "success" : "warning"}
              size="sm"
              dot
            >
              {row.status}
            </Badge>
          ),
        },
      ]}
      filters={[
        {
          key: "grade",
          label: "Grade",
          options: [
            { label: "All Grades", value: "ALL" },
            { label: "Class 7", value: "Class 7" },
            { label: "Class 8", value: "Class 8" },
            { label: "Class 9", value: "Class 9" },
          ],
          predicate: (row, val) => row.grade === val,
        },
        {
          key: "status",
          label: "Status",
          options: [
            { label: "All Statuses", value: "ALL" },
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
          ],
          predicate: (row, val) => row.status === val,
        },
      ]}
      getDetailFields={(row) => [
        { label: "Full Name", value: row.name },
        { label: "Roll Number", value: row.rollNumber },
        { label: "Email", value: row.email },
        { label: "Class & Section", value: `${row.grade} • ${row.section}` },
        { label: "Guardian Name", value: row.guardianName },
        { label: "Attendance Rate", value: `${row.attendanceRate}%` },
        { label: "Enrolled", value: row.enrolledAt },
        { label: "Status", value: row.status },
      ]}
      renderForm={(props) => <StudentForm {...props} />}
      onSave={saveAdminStudentAction}
      onDelete={deleteAdminStudentAction}
    />
  );
}

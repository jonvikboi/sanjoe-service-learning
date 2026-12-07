"use client";

import * as React from "react";
import { ClassItem } from "@/types";
import {
  deleteAdminClassAction,
  saveAdminClassAction,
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

function ClassForm({
  editingItem,
  fieldErrors,
  isPending,
  onCancel,
  onSubmitPayload,
}: AdminFormRenderProps<ClassItem>) {
  const [grade, setGrade] = React.useState(editingItem?.grade || "Class 8");
  const [section, setSection] = React.useState(editingItem?.section || "Section A");
  const [name, setName] = React.useState(editingItem?.name || "");
  const [studentCount, setStudentCount] = React.useState(
    String(editingItem?.studentCount || 36)
  );
  const [classTeacher, setClassTeacher] = React.useState(
    editingItem?.classTeacher || ""
  );
  const [academicYear, setAcademicYear] = React.useState(
    editingItem?.academicYear || "2026–2027"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitPayload({
      grade,
      section,
      name,
      studentCount: Number(studentCount),
      classTeacher,
      academicYear,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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

      <Input
        label="Class Label / Focus *"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g., 8A — Mathematics & Science"
        error={fieldErrors.name?.[0]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Class Teacher *"
          value={classTeacher}
          onChange={(e) => setClassTeacher(e.target.value)}
          placeholder="e.g., Mrs. Reena Thomas"
          error={fieldErrors.classTeacher?.[0]}
        />
        <Input
          label="Student Capacity / Count *"
          type="number"
          min={1}
          max={120}
          value={studentCount}
          onChange={(e) => setStudentCount(e.target.value)}
          error={fieldErrors.studentCount?.[0]}
        />
      </div>

      <Input
        label="Academic Year *"
        value={academicYear}
        onChange={(e) => setAcademicYear(e.target.value)}
        placeholder="2026–2027"
        error={fieldErrors.academicYear?.[0]}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {editingItem ? "Update Class" : "Create Class"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminClassesView({
  initialClasses,
}: {
  initialClasses: ClassItem[];
}) {
  return (
    <AdminManagementShell<ClassItem>
      badge="Administration • Classes"
      title="Classes & Sections"
      description="Configure grades, sections, assigned class teachers, and student capacity for the academic year."
      entityLabel="Class"
      initialItems={initialClasses}
      searchPlaceholder="Search class name or class teacher..."
      matchesSearch={(row, q) =>
        row.name.toLowerCase().includes(q) ||
        row.classTeacher.toLowerCase().includes(q) ||
        row.grade.toLowerCase().includes(q)
      }
      getItemTitle={(row) => row.name}
      columns={[
        {
          key: "name",
          header: "Class Name",
          render: (row) => (
            <span className="font-bold text-[#12324D]">{row.name}</span>
          ),
        },
        {
          key: "grade",
          header: "Grade / Section",
          render: (row) => (
            <Badge variant="terracotta" size="sm">
              {row.grade} • {row.section}
            </Badge>
          ),
        },
        {
          key: "teacher",
          header: "Class Teacher",
          render: (row) => (
            <span className="text-xs font-medium text-[#1F2328]">
              {row.classTeacher}
            </span>
          ),
        },
        {
          key: "students",
          header: "Enrolled",
          render: (row) => (
            <Badge variant="blue" size="sm">
              {row.studentCount} Students
            </Badge>
          ),
        },
        {
          key: "year",
          header: "Year",
          render: (row) => (
            <span className="text-xs text-[#64748B]">{row.academicYear}</span>
          ),
        },
      ]}
      filters={[
        {
          key: "grade",
          label: "Grade",
          options: [
            { label: "All Grades", value: "ALL" },
            { label: "Class 6", value: "Class 6" },
            { label: "Class 7", value: "Class 7" },
            { label: "Class 8", value: "Class 8" },
            { label: "Class 9", value: "Class 9" },
            { label: "Class 10", value: "Class 10" },
          ],
          predicate: (row, val) => row.grade === val,
        },
        {
          key: "section",
          label: "Section",
          options: [
            { label: "All Sections", value: "ALL" },
            { label: "Section A", value: "Section A" },
            { label: "Section B", value: "Section B" },
          ],
          predicate: (row, val) => row.section === val,
        },
      ]}
      getDetailFields={(row) => [
        { label: "Class Name", value: row.name },
        { label: "Grade", value: row.grade },
        { label: "Section", value: row.section },
        { label: "Class Teacher", value: row.classTeacher },
        { label: "Student Count", value: `${row.studentCount} Students` },
        { label: "Academic Year", value: row.academicYear },
      ]}
      renderForm={(props) => <ClassForm {...props} />}
      onSave={saveAdminClassAction}
      onDelete={deleteAdminClassAction}
    />
  );
}

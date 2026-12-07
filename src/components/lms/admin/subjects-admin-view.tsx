"use client";

import * as React from "react";
import { AdminSubjectRecord } from "@/types";
import {
  deleteAdminSubjectAction,
  saveAdminSubjectAction,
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

function SubjectForm({
  editingItem,
  fieldErrors,
  isPending,
  onCancel,
  onSubmitPayload,
}: AdminFormRenderProps<AdminSubjectRecord>) {
  const [name, setName] = React.useState(editingItem?.name || "");
  const [code, setCode] = React.useState(editingItem?.code || "");
  const [grade, setGrade] = React.useState(editingItem?.grade || "Class 8");
  const [department, setDepartment] = React.useState(
    editingItem?.department || "STEM"
  );
  const [leadTeacher, setLeadTeacher] = React.useState(
    editingItem?.leadTeacher || ""
  );
  const [chaptersCount, setChaptersCount] = React.useState(
    String(editingItem?.chaptersCount || 12)
  );
  const [status, setStatus] = React.useState<"ACTIVE" | "ARCHIVED">(
    editingItem?.status || "ACTIVE"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitPayload({
      name,
      code,
      grade,
      department,
      leadTeacher,
      chaptersCount: Number(chaptersCount),
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Subject Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Computer Science"
          error={fieldErrors.name?.[0]}
        />
        <Input
          label="Subject Code *"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g., CS-08"
          error={fieldErrors.code?.[0]}
        />
      </div>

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
          label="Department *"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          options={[
            { label: "STEM", value: "STEM" },
            { label: "Languages", value: "Languages" },
            { label: "Humanities", value: "Humanities" },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Input
            label="Lead Faculty *"
            value={leadTeacher}
            onChange={(e) => setLeadTeacher(e.target.value)}
            placeholder="e.g., Mrs. Reena Thomas"
            error={fieldErrors.leadTeacher?.[0]}
          />
        </div>
        <Input
          label="Chapters *"
          type="number"
          min={1}
          max={50}
          value={chaptersCount}
          onChange={(e) => setChaptersCount(e.target.value)}
          error={fieldErrors.chaptersCount?.[0]}
        />
      </div>

      <SelectField
        label="Syllabus Status *"
        value={status}
        onChange={(e) => setStatus(e.target.value as "ACTIVE" | "ARCHIVED")}
        options={[
          { label: "Active", value: "ACTIVE" },
          { label: "Archived", value: "ARCHIVED" },
        ]}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {editingItem ? "Update Subject" : "Add Subject"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminSubjectsView({
  initialSubjects,
}: {
  initialSubjects: AdminSubjectRecord[];
}) {
  return (
    <AdminManagementShell<AdminSubjectRecord>
      badge="Administration • Curriculum"
      title="Subjects & Syllabus"
      description="Maintain state-curriculum subjects, codes, chapter counts, and lead faculty assignments."
      entityLabel="Subject"
      initialItems={initialSubjects}
      searchPlaceholder="Search subject name, code, or lead teacher..."
      matchesSearch={(row, q) =>
        row.name.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.leadTeacher.toLowerCase().includes(q)
      }
      getItemTitle={(row) => `${row.name} (${row.code})`}
      columns={[
        {
          key: "name",
          header: "Subject",
          render: (row) => (
            <div>
              <p className="font-bold text-[#12324D]">{row.name}</p>
              <p className="text-xs text-[#64748B]">{row.grade}</p>
            </div>
          ),
        },
        {
          key: "code",
          header: "Code",
          render: (row) => (
            <Badge variant="outline" size="sm">
              {row.code}
            </Badge>
          ),
        },
        {
          key: "dept",
          header: "Department",
          render: (row) => (
            <Badge variant="blue" size="sm">
              {row.department}
            </Badge>
          ),
        },
        {
          key: "lead",
          header: "Lead Teacher",
          render: (row) => (
            <span className="text-xs font-medium text-[#12324D]">
              {row.leadTeacher}
            </span>
          ),
        },
        {
          key: "chapters",
          header: "Syllabus",
          render: (row) => (
            <span className="text-xs text-[#64748B]">
              {row.chaptersCount} chapters • {row.resourcesCount} notes
            </span>
          ),
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (
            <Badge
              variant={row.status === "ACTIVE" ? "success" : "outline"}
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
          key: "department",
          label: "Department",
          options: [
            { label: "All Departments", value: "ALL" },
            { label: "STEM", value: "STEM" },
            { label: "Languages", value: "Languages" },
            { label: "Humanities", value: "Humanities" },
          ],
          predicate: (row, val) => row.department === val,
        },
        {
          key: "status",
          label: "Status",
          options: [
            { label: "All Statuses", value: "ALL" },
            { label: "Active", value: "ACTIVE" },
            { label: "Archived", value: "ARCHIVED" },
          ],
          predicate: (row, val) => row.status === val,
        },
      ]}
      getDetailFields={(row) => [
        { label: "Subject Name", value: row.name },
        { label: "Code", value: row.code },
        { label: "Grade", value: row.grade },
        { label: "Department", value: row.department },
        { label: "Lead Faculty", value: row.leadTeacher },
        { label: "Chapters Count", value: `${row.chaptersCount} Units` },
        { label: "Published Notes", value: `${row.resourcesCount} Files` },
        { label: "Status", value: row.status },
      ]}
      renderForm={(props) => <SubjectForm {...props} />}
      onSave={saveAdminSubjectAction}
      onDelete={deleteAdminSubjectAction}
    />
  );
}

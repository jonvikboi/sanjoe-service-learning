"use client";

import * as React from "react";
import { AdminTeacherRecord } from "@/types";
import {
  deleteAdminTeacherAction,
  saveAdminTeacherAction,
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

function TeacherForm({
  editingItem,
  fieldErrors,
  isPending,
  onCancel,
  onSubmitPayload,
}: AdminFormRenderProps<AdminTeacherRecord>) {
  const [name, setName] = React.useState(editingItem?.name || "");
  const [email, setEmail] = React.useState(editingItem?.email || "");
  const [employeeId, setEmployeeId] = React.useState(editingItem?.employeeId || "");
  const [department, setDepartment] = React.useState(
    editingItem?.department || "Mathematics"
  );
  const [designation, setDesignation] = React.useState(
    editingItem?.designation || ""
  );
  const [subjects, setSubjects] = React.useState(
    editingItem?.subjects.join(", ") || ""
  );
  const [assignedClasses, setAssignedClasses] = React.useState(
    editingItem?.assignedClasses.join(", ") || ""
  );
  const [status, setStatus] = React.useState<"ACTIVE" | "ON_LEAVE">(
    editingItem?.status || "ACTIVE"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitPayload({
      name,
      email,
      employeeId,
      department,
      designation,
      subjects,
      assignedClasses,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Faculty Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Mr. Anthony Raj"
          error={fieldErrors.name?.[0]}
        />
        <Input
          label="Employee ID *"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          placeholder="e.g., FAC-122"
          error={fieldErrors.employeeId?.[0]}
        />
      </div>

      <Input
        label="School Email *"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="anthony.r@sanjoe.edu"
        error={fieldErrors.email?.[0]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SelectField
          label="Department *"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          options={[
            { label: "Mathematics", value: "Mathematics" },
            { label: "Science", value: "Science" },
            { label: "Languages", value: "Languages" },
            { label: "Humanities", value: "Humanities" },
          ]}
          error={fieldErrors.department?.[0]}
        />
        <SelectField
          label="Status *"
          value={status}
          onChange={(e) => setStatus(e.target.value as "ACTIVE" | "ON_LEAVE")}
          options={[
            { label: "Active", value: "ACTIVE" },
            { label: "On Leave", value: "ON_LEAVE" },
          ]}
        />
      </div>

      <Input
        label="Designation *"
        value={designation}
        onChange={(e) => setDesignation(e.target.value)}
        placeholder="e.g., Senior Science Educator"
        error={fieldErrors.designation?.[0]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Subjects (comma-separated) *"
          value={subjects}
          onChange={(e) => setSubjects(e.target.value)}
          placeholder="Mathematics, Physics"
          error={fieldErrors.subjects?.[0]}
        />
        <Input
          label="Assigned Classes *"
          value={assignedClasses}
          onChange={(e) => setAssignedClasses(e.target.value)}
          placeholder="Class 8A, Class 9A"
          error={fieldErrors.assignedClasses?.[0]}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {editingItem ? "Update Faculty" : "Add Faculty"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminTeachersView({
  initialTeachers,
}: {
  initialTeachers: AdminTeacherRecord[];
}) {
  return (
    <AdminManagementShell<AdminTeacherRecord>
      badge="Administration • Faculty"
      title="Teaching Faculty Directory"
      description="Manage faculty profiles, subject specializations, and assigned classroom rosters."
      entityLabel="Teacher"
      initialItems={initialTeachers}
      searchPlaceholder="Search faculty name, ID, or subject..."
      matchesSearch={(row, q) =>
        row.name.toLowerCase().includes(q) ||
        row.employeeId.toLowerCase().includes(q) ||
        row.subjects.some((s) => s.toLowerCase().includes(q))
      }
      getItemTitle={(row) => `${row.name} (${row.employeeId})`}
      columns={[
        {
          key: "name",
          header: "Faculty Member",
          render: (row) => (
            <div>
              <p className="font-bold text-[#12324D]">{row.name}</p>
              <p className="text-xs text-[#64748B]">{row.designation}</p>
            </div>
          ),
        },
        {
          key: "empId",
          header: "ID",
          render: (row) => (
            <Badge variant="outline" size="sm">
              {row.employeeId}
            </Badge>
          ),
        },
        {
          key: "dept",
          header: "Department",
          render: (row) => (
            <span className="font-medium text-[#2C5D7D]">{row.department}</span>
          ),
        },
        {
          key: "classes",
          header: "Classes",
          render: (row) => (
            <span className="text-xs text-[#12324D]">
              {row.assignedClasses.join(", ")}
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
              {row.status === "ACTIVE" ? "Active" : "On Leave"}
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
            { label: "Mathematics", value: "Mathematics" },
            { label: "Science", value: "Science" },
            { label: "Languages", value: "Languages" },
          ],
          predicate: (row, val) => row.department === val,
        },
        {
          key: "status",
          label: "Status",
          options: [
            { label: "All Statuses", value: "ALL" },
            { label: "Active", value: "ACTIVE" },
            { label: "On Leave", value: "ON_LEAVE" },
          ],
          predicate: (row, val) => row.status === val,
        },
      ]}
      getDetailFields={(row) => [
        { label: "Faculty Name", value: row.name },
        { label: "Employee ID", value: row.employeeId },
        { label: "Email", value: row.email },
        { label: "Department", value: row.department },
        { label: "Designation", value: row.designation },
        { label: "Status", value: row.status },
        { label: "Subjects", value: row.subjects.join(", ") },
        { label: "Assigned Classes", value: row.assignedClasses.join(", ") },
      ]}
      renderForm={(props) => <TeacherForm {...props} />}
      onSave={saveAdminTeacherAction}
      onDelete={deleteAdminTeacherAction}
    />
  );
}

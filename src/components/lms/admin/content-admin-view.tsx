"use client";

import * as React from "react";
import { EducationalContentItem } from "@/types";
import {
  deleteEducationalContentAction,
  saveEducationalContentAction,
} from "@/app/actions/lms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DialogFooter } from "@/components/ui/dialog";
import {
  AdminFormRenderProps,
  AdminManagementShell,
} from "@/components/lms/admin-crud-shell";
import { SelectField, TextareaField } from "@/components/lms/form-fields";

function ContentForm({
  editingItem,
  fieldErrors,
  isPending,
  onCancel,
  onSubmitPayload,
}: AdminFormRenderProps<EducationalContentItem>) {
  const [title, setTitle] = React.useState(editingItem?.title || "");
  const [category, setCategory] = React.useState<
    EducationalContentItem["category"]
  >(editingItem?.category || "Science Curiosity");
  const [targetGrade, setTargetGrade] = React.useState(
    editingItem?.targetGrade || "Grades 6–10"
  );
  const [summary, setSummary] = React.useState(editingItem?.summary || "");
  const [body, setBody] = React.useState(editingItem?.body || "");
  const [status, setStatus] = React.useState<"PUBLISHED" | "DRAFT">(
    editingItem?.status || "PUBLISHED"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitPayload({
      title,
      category,
      targetGrade,
      summary,
      body,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Article Title *"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g., How Solar Panels Convert Sunlight"
        error={fieldErrors.title?.[0]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SelectField
          label="Category *"
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as EducationalContentItem["category"])
          }
          options={[
            { label: "Science Curiosity", value: "Science Curiosity" },
            { label: "Math Concept", value: "Math Concept" },
            { label: "Study Strategy", value: "Study Strategy" },
            { label: "Wellness", value: "Wellness" },
            { label: "General Knowledge", value: "General Knowledge" },
          ]}
        />
        <Input
          label="Target Grade *"
          value={targetGrade}
          onChange={(e) => setTargetGrade(e.target.value)}
          error={fieldErrors.targetGrade?.[0]}
        />
        <SelectField
          label="Status *"
          value={status}
          onChange={(e) => setStatus(e.target.value as "PUBLISHED" | "DRAFT")}
          options={[
            { label: "Published", value: "PUBLISHED" },
            { label: "Draft", value: "DRAFT" },
          ]}
        />
      </div>

      <Input
        label="Short Summary *"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        error={fieldErrors.summary?.[0]}
      />

      <TextareaField
        label="Body Content *"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        error={fieldErrors.body?.[0]}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {editingItem ? "Update Article" : "Publish Content"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminContentView({
  initialContent,
}: {
  initialContent: EducationalContentItem[];
}) {
  return (
    <AdminManagementShell<EducationalContentItem>
      badge="Administration • Content Moderation"
      title="Content Management"
      description="Review, publish, and curate Learning Hub articles, study guides, and wellness content."
      entityLabel="Content"
      initialItems={initialContent}
      searchPlaceholder="Search title, summary, or author..."
      matchesSearch={(row, q) =>
        row.title.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q) ||
        row.author.toLowerCase().includes(q)
      }
      getItemTitle={(row) => row.title}
      columns={[
        {
          key: "title",
          header: "Article Title",
          render: (row) => (
            <div className="max-w-[260px]">
              <p className="font-bold text-[#12324D] truncate">{row.title}</p>
              <p className="text-xs text-[#64748B] truncate">{row.summary}</p>
            </div>
          ),
        },
        {
          key: "category",
          header: "Category",
          render: (row) => (
            <Badge variant="terracotta" size="sm">
              {row.category}
            </Badge>
          ),
        },
        {
          key: "grade",
          header: "Audience",
          render: (row) => (
            <span className="text-xs font-medium text-[#2C5D7D]">
              {row.targetGrade}
            </span>
          ),
        },
        {
          key: "author",
          header: "Author",
          render: (row) => (
            <span className="text-xs text-[#64748B]">{row.author}</span>
          ),
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (
            <Badge
              variant={row.status === "PUBLISHED" ? "success" : "warning"}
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
          key: "category",
          label: "Category",
          options: [
            { label: "All Categories", value: "ALL" },
            { label: "Science Curiosity", value: "Science Curiosity" },
            { label: "Math Concept", value: "Math Concept" },
            { label: "Wellness", value: "Wellness" },
            { label: "General Knowledge", value: "General Knowledge" },
          ],
          predicate: (row, val) => row.category === val,
        },
        {
          key: "status",
          label: "Publish Status",
          options: [
            { label: "All Statuses", value: "ALL" },
            { label: "Published", value: "PUBLISHED" },
            { label: "Draft", value: "DRAFT" },
          ],
          predicate: (row, val) => row.status === val,
        },
      ]}
      getDetailFields={(row) => [
        { label: "Title", value: row.title },
        { label: "Category", value: row.category },
        { label: "Target Grade", value: row.targetGrade },
        { label: "Author", value: row.author },
        { label: "Published", value: row.publishedAt },
        { label: "Status", value: row.status },
        { label: "Summary", value: row.summary },
        { label: "Full Content", value: row.body },
      ]}
      renderForm={(props) => <ContentForm {...props} />}
      onSave={saveEducationalContentAction}
      onDelete={deleteEducationalContentAction}
    />
  );
}

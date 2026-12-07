"use client";

import * as React from "react";
import { Eye, Pencil, Plus, Search, Trash2, X } from "lucide-react";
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
import { StatusBanner } from "@/components/lms/status-banner";
import { ConfirmDialog } from "@/components/lms/confirm-dialog";
import { LmsPageHeader } from "@/components/lms/lms-page-header";
import { SelectField, SelectOption } from "@/components/lms/form-fields";
import { LmsActionResult } from "@/app/actions/lms";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export interface AdminFilterConfig<T> {
  key: string;
  label: string;
  options: SelectOption[];
  predicate: (row: T, selectedValue: string) => boolean;
}

export interface AdminDetailField {
  label: string;
  value: React.ReactNode;
}

export interface AdminFormRenderProps<T> {
  editingItem: T | null;
  fieldErrors: Record<string, string[]>;
  isPending: boolean;
  onCancel: () => void;
  onSubmitPayload: (payload: Record<string, unknown>) => Promise<void>;
}

export interface AdminManagementShellProps<T extends { id: string }> {
  badge: string;
  title: string;
  description: string;
  entityLabel: string;
  initialItems: T[];
  columns: AdminTableColumn<T>[];
  filters?: AdminFilterConfig<T>[];
  searchPlaceholder: string;
  matchesSearch: (row: T, query: string) => boolean;
  getItemTitle: (row: T) => string;
  getDetailFields: (row: T) => AdminDetailField[];
  renderForm: (props: AdminFormRenderProps<T>) => React.ReactNode;
  onSave: (payload: Record<string, unknown>) => Promise<LmsActionResult<T>>;
  onDelete: (id: string) => Promise<LmsActionResult<null>>;
}

export function AdminManagementShell<T extends { id: string }>({
  badge,
  title,
  description,
  entityLabel,
  initialItems,
  columns,
  filters = [],
  searchPlaceholder,
  matchesSearch,
  getItemTitle,
  getDetailFields,
  renderForm,
  onSave,
  onDelete,
}: AdminManagementShellProps<T>) {
  const [items, setItems] = React.useState<T[]>(initialItems);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterValues, setFilterValues] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(filters.map((f) => [f.key, "ALL"]))
  );

  const [banner, setBanner] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<T | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isPending, setIsPending] = React.useState(false);

  const [detailItem, setDetailItem] = React.useState<T | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<T | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((row) => {
      if (q && !matchesSearch(row, q)) return false;
      for (const filter of filters) {
        const val = filterValues[filter.key] || "ALL";
        if (val !== "ALL" && !filter.predicate(row, val)) return false;
      }
      return true;
    });
  }, [items, searchQuery, filterValues, filters, matchesSearch]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    Object.values(filterValues).some((v) => v !== "ALL");

  const resetFilters = () => {
    setSearchQuery("");
    setFilterValues(Object.fromEntries(filters.map((f) => [f.key, "ALL"])));
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEditModal = (item: T) => {
    setEditingItem(item);
    setFieldErrors({});
    setFormOpen(true);
  };

  const handleSave = async (payload: Record<string, unknown>) => {
    setIsPending(true);
    setFieldErrors({});
    try {
      const result = await onSave({
        ...payload,
        id: editingItem ? editingItem.id : undefined,
      });

      if (!result.success || !result.data) {
        setFieldErrors(result.fieldErrors || {});
        setBanner({
          type: "error",
          message: result.error || `Could not save ${entityLabel.toLowerCase()}.`,
        });
        return;
      }

      const savedRecord = result.data;
      setItems((prev) => {
        const exists = prev.some((r) => r.id === savedRecord.id);
        return exists
          ? prev.map((r) => (r.id === savedRecord.id ? savedRecord : r))
          : [savedRecord, ...prev];
      });
      setFormOpen(false);
      setEditingItem(null);
      setBanner({
        type: "success",
        message: result.message || `${entityLabel} saved successfully.`,
      });
    } catch {
      setBanner({
        type: "error",
        message: `Unexpected error saving ${entityLabel.toLowerCase()}. Please try again.`,
      });
    } finally {
      setIsPending(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await onDelete(deleteTarget.id);
      if (!result.success) {
        setBanner({
          type: "error",
          message: result.error || `Could not delete ${entityLabel.toLowerCase()}.`,
        });
      } else {
        setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        if (detailItem?.id === deleteTarget.id) setDetailItem(null);
        setBanner({
          type: "success",
          message: result.message || `${entityLabel} removed successfully.`,
        });
      }
      setDeleteTarget(null);
    } catch {
      setBanner({
        type: "error",
        message: `Failed to delete ${entityLabel.toLowerCase()}.`,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge={badge}
        title={title}
        description={description}
        backHref="/admin/dashboard"
        actions={
          <Button
            type="button"
            onClick={openCreateModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add {entityLabel}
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

      {/* Search + Multi-Criteria Filter Toolbar */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className={filters.length > 0 ? "md:col-span-5" : "md:col-span-10"}>
            <Input
              label="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              leftIcon={<Search className="h-4 w-4" />}
              rightIcon={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="hover:text-[#12324D] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : undefined
              }
            />
          </div>

          {filters.map((filter) => (
            <div key={filter.key} className="md:col-span-3">
              <SelectField
                label={filter.label}
                value={filterValues[filter.key] || "ALL"}
                onChange={(e) =>
                  setFilterValues((prev) => ({
                    ...prev,
                    [filter.key]: e.target.value,
                  }))
                }
                options={filter.options}
              />
            </div>
          ))}

          {hasActiveFilters && (
            <div className="md:col-span-1 flex md:justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="h-11 w-full md:w-auto"
              >
                Reset
              </Button>
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-[#12324D]">{filteredItems.length}</strong> of{" "}
            {items.length} {entityLabel.toLowerCase()} records
          </span>
        </div>
      </div>

      {/* Responsive Table or Empty State */}
      {filteredItems.length === 0 ? (
        <EmptyState
          title={`No ${entityLabel.toLowerCase()} records found`}
          description={
            hasActiveFilters
              ? "Try adjusting your search query or filter selections."
              : `No ${entityLabel.toLowerCase()} records exist yet. Create one to get started.`
          }
          actionLabel={hasActiveFilters ? "Clear Filters" : `Add ${entityLabel}`}
          onAction={hasActiveFilters ? resetFilters : openCreateModal}
        />
      ) : (
        <div className="rounded-2xl border border-[#E6D9D4] bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6D9D4] bg-[#FAF7F3] text-[11px] font-bold uppercase tracking-wider text-[#12324D]">
                  {columns.map((col) => (
                    <th key={col.key} className={`px-4 py-3.5 ${col.className || ""}`}>
                      {col.header}
                    </th>
                  ))}
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF7F3] text-xs sm:text-sm">
                {filteredItems.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#FAF7F3]/70 transition-colors"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className || ""}`}>
                        {col.render(row)}
                      </td>
                    ))}
                    <td className="px-4 py-3.5 align-middle text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailItem(row)}
                          aria-label={`View details for ${getItemTitle(row)}`}
                          className="h-8 px-2 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(row)}
                          aria-label={`Edit ${getItemTitle(row)}`}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(row)}
                          aria-label={`Delete ${getItemTitle(row)}`}
                          className="h-8 px-2 text-xs text-[#C62828] hover:bg-rose-50 hover:text-[#C62828]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? `Edit ${entityLabel}` : `Add New ${entityLabel}`}
            </DialogTitle>
            <DialogDescription>
              All fields are validated before updating the school registry.
            </DialogDescription>
          </DialogHeader>

          <div className="pt-4">
            {renderForm({
              editingItem,
              fieldErrors,
              isPending,
              onCancel: () => setFormOpen(false),
              onSubmitPayload: handleSave,
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Row Detail View Modal */}
      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {detailItem && (
            <>
              <DialogHeader>
                <DialogTitle>{getItemTitle(detailItem)}</DialogTitle>
                <DialogDescription>
                  Complete {entityLabel.toLowerCase()} record overview
                </DialogDescription>
              </DialogHeader>

              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#E6D9D4] bg-[#FAF7F3] p-4">
                {getDetailFields(detailItem).map((field, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      {field.label}
                    </dt>
                    <dd className="text-xs sm:text-sm font-medium text-[#12324D] break-words">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailItem(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="navy"
                  onClick={() => {
                    const current = detailItem;
                    setDetailItem(null);
                    openEditModal(current);
                  }}
                >
                  Edit {entityLabel}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Destructive Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${entityLabel}?`}
        description={
          deleteTarget
            ? `Are you sure you want to remove "${getItemTitle(deleteTarget)}"? This action updates the institutional directory.`
            : ""
        }
        confirmLabel={`Delete ${entityLabel}`}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/domains/finance/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/domains/finance/data/taxonomy";
import type { Category } from "@/types/finance/db";

const PRESET_GROUPS = ["Markets", "Your Money", "Economy & Tech"] as const;
type GroupMode = "none" | (typeof PRESET_GROUPS)[number] | "custom";

interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  groupMode: GroupMode;
  customGroup: string;
  navLabel: string;
  isFeatured: boolean;
  sortOrder: string;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  description: "",
  groupMode: "none",
  customGroup: "",
  navLabel: "",
  isFeatured: false,
  sortOrder: "0",
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formFromCategory(c: Category): CategoryFormState {
  const group = c.nav_group?.trim() || "";
  let groupMode: GroupMode = "none";
  let customGroup = "";
  if (group) {
    if ((PRESET_GROUPS as readonly string[]).includes(group)) {
      groupMode = group as (typeof PRESET_GROUPS)[number];
    } else {
      groupMode = "custom";
      customGroup = group;
    }
  }
  return {
    name: c.name,
    slug: c.slug,
    description: c.description ?? "",
    groupMode,
    customGroup,
    navLabel: c.nav_label ?? "",
    isFeatured: Boolean(c.is_featured),
    sortOrder: String(c.sort_order ?? 0),
  };
}

function resolveNavGroup(form: CategoryFormState): string | null {
  if (form.groupMode === "none") return null;
  if (form.groupMode === "custom") {
    const trimmed = form.customGroup.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return form.groupMode;
}

export function CategoriesClient({
  initialCategories,
  loadError,
}: {
  initialCategories: Category[];
  loadError?: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function startEdit(c: Category) {
    setEditingId(c.id);
    setForm(formFromCategory(c));
  }

  function submit() {
    if (!form.name.trim()) {
      toast.error("Name required");
      return;
    }
    const parsedSortOrder = Number.parseInt(form.sortOrder, 10);
    if (Number.isNaN(parsedSortOrder)) {
      toast.error("Sort order must be an integer");
      return;
    }
    if (form.groupMode === "custom" && !form.customGroup.trim()) {
      toast.error("Enter a custom group name or choose None");
      return;
    }

    const navGroup = resolveNavGroup(form);
    const navLabel = form.navLabel.trim() || null;
    const normalizedSlug = slugify(form.slug || form.name);

    startTransition(async () => {
      try {
        if (editingId) {
          const updated = await updateCategory(editingId, {
            name: form.name.trim(),
            slug: normalizedSlug,
            description: form.description,
            nav_group: navGroup,
            nav_label: navLabel,
            is_featured: form.isFeatured,
            sort_order: parsedSortOrder,
          });
          if (!updated) {
            toast.error("Category not found.");
            return;
          }
          toast.success("Category updated");
          resetForm();
          router.refresh();
          return;
        }

        const result = await createCategory({
          name: form.name.trim(),
          slug: normalizedSlug,
          description: form.description,
          color: "#059669",
          nav_group: navGroup,
          nav_label: navLabel,
          is_featured: form.isFeatured,
          sort_order: parsedSortOrder,
        });
        if (result.error || !result.data) {
          toast.error(result.error || "Create failed.");
          return;
        }
        resetForm();
        toast.success("Category added");
        router.refresh();
      } catch (err) {
        console.error(err);
        toast.error(
          err instanceof Error
            ? err.message
            : editingId
              ? "Update failed."
              : "Create failed.",
        );
      }
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      try {
        await deleteCategory(id);
        if (editingId === id) {
          resetForm();
        }
        toast.success("Removed");
        router.refresh();
      } catch (err) {
        console.error(err);
        toast.error(
          err instanceof Error && err.message.includes("foreign key")
            ? "Category is still used by posts."
            : "Delete failed.",
        );
      }
    });
  }

  return (
    <AdminShell>
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">
        Categories
      </h1>
      {loadError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Failed to load categories: {loadError}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-[1fr_340px]">
        <div
          className={
            "overflow-x-auto rounded-xl border border-border/60 bg-card " +
            (pending ? "opacity-60" : "")
          }
        >
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {initialCategories.map((c) => (
                <tr
                  key={c.id}
                  className={
                    "border-t border-border/60 " +
                    (editingId === c.id ? "bg-primary/5" : "")
                  }
                >
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-2">
                      <span>{c.name}</span>
                      {c.nav_label && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-normal text-muted-foreground">
                          Header: {c.nav_label}
                        </span>
                      )}
                    </div>
                    {c.description && (
                      <div className="text-xs text-muted-foreground">
                        {c.description}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    /{c.slug}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {c.nav_group || "—"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {c.is_featured ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Featured
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label={`Edit category ${c.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(c.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Delete category ${c.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loadError && initialCategories.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No categories yet — add the first one.
                  </td>
                </tr>
              )}
              {loadError && initialCategories.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-destructive"
                  >
                    Unable to load categories.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="h-fit rounded-xl border border-border/60 bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {editingId ? "Edit category" : "New category"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )}
          </div>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Name
              </label>
              <Input
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Slug
              </label>
              <Input
                placeholder="slug (optional)"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="font-mono text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Description
              </label>
              <Textarea
                placeholder="Description"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Nav group
              </label>
              <select
                value={form.groupMode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    groupMode: e.target.value as GroupMode,
                  })
                }
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="none">None</option>
                {PRESET_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
                <option value="custom">Custom...</option>
              </select>
              {form.groupMode === "custom" && (
                <Input
                  placeholder="Custom group name"
                  value={form.customGroup}
                  onChange={(e) =>
                    setForm({ ...form, customGroup: e.target.value })
                  }
                  className="mt-2"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Short header label (optional)
              </label>
              <Input
                placeholder="e.g. News"
                value={form.navLabel}
                onChange={(e) => setForm({ ...form, navLabel: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Sort order
              </label>
              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: e.target.value })
                }
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm({ ...form, isFeatured: e.target.checked })
                }
                className="h-4 w-4 rounded border-input accent-emerald-600"
              />
              <span>Featured in header</span>
            </label>

            <Button onClick={submit} className="w-full" disabled={pending}>
              {editingId ? (
                <>
                  <Save className="mr-2 h-4 w-4" /> Save changes
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" /> Add
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

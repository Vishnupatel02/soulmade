"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";
import {
  archiveCategoryAction,
  createCategoryAction,
} from "@/modules/admin/actions";

export function AdminCategoriesClient({
  categories,
}: {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    sortOrder: number;
  }>;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    setError(null);
    try {
      const res = await createCategoryAction(new FormData(form));
      if (!res.ok) {
        setError(res.error ?? "Could not create category.");
        return;
      }
      form.reset();
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border border-cotton-200 bg-cotton-100 p-5 md:grid-cols-12 md:items-end"
      >
        {error && (
          <p role="alert" className="text-[0.875rem] text-madder md:col-span-12">
            {error}
          </p>
        )}
        <div className="md:col-span-3">
          <TextField id="cat-name" name="name" label="Category name" required />
        </div>
        <div className="md:col-span-3">
          <TextField id="cat-slug" name="slug" label="Slug (optional)" />
        </div>
        <div className="md:col-span-4">
          <TextField id="cat-desc" name="description" label="Short description" />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="primary" isLoading={saving} className="w-full">
            Add
          </Button>
        </div>
      </form>

      <div className="overflow-x-auto border border-cotton-200 bg-cotton-50">
        <table className="w-full text-left text-[0.875rem]">
          <thead className="border-b border-cotton-200 bg-cotton-100">
            <tr>
              <th className="px-4 py-3 font-bold">Name</th>
              <th className="px-4 py-3 font-bold">Slug</th>
              <th className="px-4 py-3 font-bold">Description</th>
              <th className="px-4 py-3 font-bold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cotton-200">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-4 py-3 font-bold">{cat.name}</td>
                <td className="px-4 py-3 text-ink-soft">{cat.slug}</td>
                <td className="px-4 py-3 text-ink-soft">{cat.description ?? ""}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Archive category "${cat.name}"?`)) return;
                      await archiveCategoryAction(cat.id);
                      router.refresh();
                    }}
                    className="text-[0.8125rem] font-bold text-madder underline underline-offset-4"
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

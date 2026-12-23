import { asc, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories } from "@/db/schema";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export default async function AdminCategoriesPage() {
  const db = getDb();
  const rows = await db
    .select()
    .from(categories)
    .where(isNull(categories.archivedAt))
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Categories</h1>
      <AdminCategoriesClient categories={rows} />
    </div>
  );
}

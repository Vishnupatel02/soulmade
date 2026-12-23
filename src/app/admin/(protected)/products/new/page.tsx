import Link from "next/link";
import { asc, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories } from "@/db/schema";
import { AdminProductForm } from "@/components/admin/ProductForm";

export default async function AdminNewProductPage() {
  const db = getDb();
  const catRows = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .where(isNull(categories.archivedAt))
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-h1 text-ink">Add product</h1>
        <Link
          href="/admin/products"
          className="text-[0.875rem] font-bold text-indigo-vat underline underline-offset-4"
        >
          Back to products
        </Link>
      </div>

      {catRows.length === 0 ? (
        <p className="border border-dashed border-cotton-200 bg-cotton-100 p-6 text-ink">
          Create a category first (or run <code>npm run db:seed</code> to seed
          the 6 default categories) before adding products.
        </p>
      ) : (
        <AdminProductForm categories={catRows} />
      )}
    </div>
  );
}

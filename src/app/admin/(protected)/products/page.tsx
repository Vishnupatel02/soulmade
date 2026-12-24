import Link from "next/link";
import { desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories, products } from "@/db/schema";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export default async function AdminProductsPage() {
  const db = getDb();
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      pricePaise: products.pricePaise,
      availability: products.availability,
      stockQuantity: products.stockQuantity,
      status: products.status,
      isFeatured: products.isFeatured,
      meeshoUrl: products.meeshoUrl,
      meeshoEnabled: products.meeshoEnabled,
      meeshoStatus: products.meeshoStatus,
      categoryName: categories.name,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(isNull(products.archivedAt))
    .orderBy(desc(products.updatedAt))
    .limit(200);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="type-h1 text-ink">Products</h1>
        <Link
          href="/admin/products/new"
          prefetch={false}
          className="inline-flex min-h-[44px] items-center rounded-[4px] bg-indigo-vat px-4 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
        >
          Add product
        </Link>
      </div>

      {/* Mobile stacked cards */}
      <div className="space-y-3 md:hidden">
        {rows.length === 0 ? (
          <p className="border border-dashed border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem] text-ink-soft">
            No products yet. Tap Add product above.
          </p>
        ) : (
          rows.map((p) => (
            <div
              key={p.id}
              className="space-y-2 border border-cotton-200 bg-cotton-100 p-4"
            >
              <Link href={`/admin/products/${p.id}`} prefetch={false} className="block space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold text-indigo-vat">{p.name}</p>
                  <StatusPill
                    label={p.status === "published" ? "Published" : "Draft"}
                    tone={p.status === "published" ? "success" : "neutral"}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.875rem]">
                  <span className="text-ink-soft">{p.categoryName}</span>
                  <Price paise={p.pricePaise} className="font-bold text-ink" />
                </div>
                <p className="text-[0.8125rem] text-ink-soft">
                  Meesho:{" "}
                  {p.meeshoEnabled && p.meeshoStatus === "listed" && p.meeshoUrl
                    ? "Buy enabled"
                    : p.meeshoStatus === "not_listed"
                      ? "Not listed"
                      : `${p.meeshoStatus} (hidden)`}
                </p>
              </Link>
              <div className="flex justify-end pt-1">
                <DeleteProductButton
                  productId={p.id}
                  productName={p.name}
                  compact
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto border border-cotton-200 bg-cotton-50 md:block">
        <table className="w-full text-left text-[0.875rem]">
          <thead className="border-b border-cotton-200 bg-cotton-100">
            <tr>
              <th className="px-4 py-3 font-bold">Product</th>
              <th className="px-4 py-3 font-bold">Category</th>
              <th className="px-4 py-3 font-bold">Price</th>
              <th className="px-4 py-3 font-bold">Availability</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Meesho</th>
              <th className="px-4 py-3 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cotton-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-ink-soft">
                  No products yet. Add your first product above.
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      prefetch={false}
                      className="font-bold text-indigo-vat underline underline-offset-4"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{p.categoryName}</td>
                  <td className="px-4 py-3">
                    <Price paise={p.pricePaise} />
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {p.availability.replaceAll("_", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      label={p.status === "published" ? "Published" : "Draft"}
                      tone={p.status === "published" ? "success" : "neutral"}
                    />
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {p.meeshoEnabled && p.meeshoStatus === "listed" && p.meeshoUrl
                      ? "Buy enabled"
                      : p.meeshoStatus === "not_listed"
                        ? "Not listed"
                        : `${p.meeshoStatus} (hidden)`}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteProductButton
                      productId={p.id}
                      productName={p.name}
                      compact
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

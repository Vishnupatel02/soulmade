import Link from "next/link";
import { desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories, products } from "@/db/schema";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";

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
    .orderBy(desc(products.updatedAt));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-h1 text-ink">Products</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-[44px] items-center rounded-[4px] bg-indigo-vat px-4 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
        >
          Add product
        </Link>
      </div>

      <div className="overflow-x-auto border border-cotton-200 bg-cotton-50">
        <table className="w-full text-left text-[0.875rem]">
          <thead className="border-b border-cotton-200 bg-cotton-100">
            <tr>
              <th className="px-4 py-3 font-bold">Product</th>
              <th className="px-4 py-3 font-bold">Category</th>
              <th className="px-4 py-3 font-bold">Price</th>
              <th className="px-4 py-3 font-bold">Stock</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Meesho</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cotton-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-ink-soft">
                  No products yet. Add your first crochet product above.
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="font-bold text-indigo-vat underline underline-offset-4"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{p.categoryName}</td>
                  <td className="px-4 py-3">
                    <Price paise={p.pricePaise} />
                  </td>
                  <td className="tabular-nums px-4 py-3">
                    {p.availability === "made_to_order"
                      ? "Made to order"
                      : p.stockQuantity}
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { asc, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { products } from "@/db/schema";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export default async function AdminInventoryPage() {
  const db = getDb();
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      availability: products.availability,
      stockQuantity: products.stockQuantity,
    })
    .from(products)
    .where(isNull(products.archivedAt))
    .orderBy(asc(products.stockQuantity), asc(products.name))
    .limit(200);

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Inventory</h1>
      <AdminInventoryClient rows={rows} />
    </div>
  );
}

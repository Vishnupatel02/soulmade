import { desc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { productEnquiries } from "@/db/schema";
import { AdminEnquiriesClient } from "@/components/admin/AdminEnquiriesClient";

export default async function AdminEnquiriesPage() {
  const db = getDb();
  const rows = await db
    .select()
    .from(productEnquiries)
    .orderBy(desc(productEnquiries.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Product enquiries</h1>
      <AdminEnquiriesClient
        items={rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

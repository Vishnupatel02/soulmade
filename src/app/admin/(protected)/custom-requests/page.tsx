import { desc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { customRequests } from "@/db/schema";
import { AdminCustomRequestsClient } from "@/components/admin/AdminCustomRequestsClient";

export default async function AdminCustomRequestsPage() {
  const db = getDb();
  const rows = await db
    .select()
    .from(customRequests)
    .orderBy(desc(customRequests.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Custom order requests</h1>
      <AdminCustomRequestsClient items={rows} />
    </div>
  );
}

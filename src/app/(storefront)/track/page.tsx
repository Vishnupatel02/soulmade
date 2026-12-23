import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Track order" };

export default function TrackOrderPage() {
  return (
    <PolicyPage
      title="Track your order"
      summary="Enter your order number along with the phone number or email used at checkout to see the current status and status history."
      pendingNote="Phase 4 will connect this lookup to the rate-limited order tracking server action once PostgreSQL is configured."
    />
  );
}

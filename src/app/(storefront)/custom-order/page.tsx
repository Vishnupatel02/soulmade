import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Custom order request" };

export default function CustomOrderPage() {
  return (
    <PolicyPage
      title="Custom order request"
      summary="Tell us the item type, colours, approximate budget, and the date you need it by."
      pendingNote="Phase 4 will wire this page to the live custom_requests database table and admin queue once PostgreSQL is connected."
    />
  );
}

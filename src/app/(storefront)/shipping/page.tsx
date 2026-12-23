import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Shipping and delivery" };

export default function ShippingPage() {
  return (
    <PolicyPage
      title="Shipping and delivery"
      summary="Handmade and made-to-order pieces require preparation time before dispatch."
      pendingNote="Pending owner input: shipping regions, courier methods, shipping charges, local pickup availability, and real lead times (PROJECT_REQUIREMENTS.md questions 6 to 10)."
    />
  );
}

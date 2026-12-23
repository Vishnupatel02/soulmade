import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns and refunds"
      summary="Return, exchange, and refund terms for ready-to-ship and customised handmade items."
      pendingNote="Pending owner input: factual return window, damaged-in-transit process, and rules for custom or made-to-order pieces (PROJECT_REQUIREMENTS.md question 10)."
    />
  );
}

import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of service"
      summary="Terms governing orders, pricing, payments, and custom requests on this storefront."
      pendingNote="Pending owner input: legal seller name, business address, governing jurisdiction, and payment/cancellation terms (PROJECT_REQUIREMENTS.md questions 17 and 18)."
    />
  );
}

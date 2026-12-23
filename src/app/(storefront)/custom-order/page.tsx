import type { Metadata } from "next";
import { CustomOrderForm } from "@/components/storefront/CustomOrderForm";

export const metadata: Metadata = { title: "Custom order request" };

export default function CustomOrderPage() {
  return (
    <div className="site-container py-14 md:py-20">
      <div className="mb-8 max-w-[60ch] space-y-3">
        <h1 className="type-h1 text-ink">Custom order request</h1>
        <p className="text-ink-soft">
          Tell us the item type, preferred colours, budget range, and when you
          need it. The maker responds with availability and a real quote before
          any payment is requested.
        </p>
      </div>
      <CustomOrderForm />
    </div>
  );
}

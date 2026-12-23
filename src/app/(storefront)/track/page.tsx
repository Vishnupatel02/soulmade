import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/storefront/TrackOrderForm";

export const metadata: Metadata = { title: "Track order" };

export default function TrackOrderPage() {
  return (
    <div className="site-container py-14 md:py-20">
      <div className="mb-8 max-w-[60ch] space-y-3">
        <h1 className="type-h1 text-ink">Track your order</h1>
        <p className="text-ink-soft">
          Enter your order number along with the phone number or email used at
          checkout to see the current status and history.
        </p>
      </div>
      <TrackOrderForm />
    </div>
  );
}

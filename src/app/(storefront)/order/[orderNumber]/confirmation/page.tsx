import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";
import { CopyOrderButton } from "@/components/storefront/CopyOrderButton";
import { StitchDivider } from "@/components/ui/StitchDivider";

export const metadata: Metadata = { title: "Order confirmation" };

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  return (
    <div className="site-container py-16 md:py-24">
      <div className="max-w-[60ch] space-y-6 border border-cotton-200 bg-cotton-100 p-8">
        <h1 className="type-h1 text-ink">Order received</h1>
        <p className="text-ink-soft">
          Save your order number below. You can use it together with your phone
          number or email on the tracking page to check status updates.
        </p>

        <div className="border border-dashed border-cotton-200 bg-cotton-50 p-4">
          <p className="text-[0.8125rem] font-bold text-ink-soft">
            Order number
          </p>
          <p className="tabular-nums mt-1 font-display text-[1.75rem] font-semibold text-ink">
            {orderNumber}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <CopyOrderButton orderNumber={orderNumber} />
          <LinkButton href="/track" variant="primary">
            Track order
          </LinkButton>
        </div>

        <StitchDivider />

        <p className="text-[0.875rem] text-ink-soft">
          For manual UPI confirmation orders, no money has been charged yet. The
          seller will review your order and reach out with payment instructions.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import {
  buildUpiPaymentUri,
  UPI_APP_OPTIONS,
  type UpiAppId,
} from "@/lib/payments/upi";
import { Price } from "@/components/ui/Price";
import { LinkButton } from "@/components/ui/Button";
import { CopyOrderButton } from "@/components/storefront/CopyOrderButton";
import { UpiPaymentPanel } from "@/components/storefront/UpiPaymentPanel";
import { StitchDivider } from "@/components/ui/StitchDivider";

export const metadata: Metadata = { title: "Order confirmation" };

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const settings = await getPublicSiteSettings();

  let order: {
    orderNumber: string;
    totalPaise: number;
    paymentMethod: string;
    paymentStatus: string;
    upiApp: string | null;
    upiReference: string | null;
  } | null = null;

  if (process.env.DATABASE_URL) {
    try {
      const db = getDb();
      const [row] = await db
        .select({
          orderNumber: orders.orderNumber,
          totalPaise: orders.totalPaise,
          paymentMethod: orders.paymentMethod,
          paymentStatus: orders.paymentStatus,
          upiApp: orders.upiApp,
          upiReference: orders.upiReference,
        })
        .from(orders)
        .where(eq(orders.orderNumber, orderNumber.toUpperCase()))
        .limit(1);
      if (row) order = row;
    } catch {
      order = null;
    }
  }

  const appId = (order?.upiApp ?? "any") as UpiAppId;
  const appLabel =
    UPI_APP_OPTIONS.find((a) => a.id === appId)?.label ?? "UPI app";
  const payeeName =
    settings.upiPayeeName?.trim() ||
    settings.storeName?.trim() ||
    "soulmate handcrafted gifts";

  const upiUri =
    order && settings.upiId
      ? buildUpiPaymentUri({
          upiId: settings.upiId,
          payeeName,
          amountPaise: order.totalPaise,
          orderNumber: order.orderNumber,
          app: appId,
        })
      : null;

  const genericUpiUri =
    order && settings.upiId
      ? buildUpiPaymentUri({
          upiId: settings.upiId,
          payeeName,
          amountPaise: order.totalPaise,
          orderNumber: order.orderNumber,
          app: "any",
        })
      : null;

  return (
    <div className="site-container py-16 md:py-24">
      <div className="max-w-[68ch] space-y-6 border border-cotton-200 bg-cotton-100 p-6 md:p-8">
        <h1 className="type-h1 text-ink">Order received</h1>
        <p className="text-ink-soft">
          Save your order number below. You can use it together with your phone
          number or email on the tracking page to check status updates.
        </p>

        <div className="flex flex-wrap items-end justify-between gap-4 border border-dashed border-cotton-200 bg-cotton-50 p-4">
          <div>
            <p className="text-[0.8125rem] font-bold text-ink-soft">
              Order number
            </p>
            <p className="tabular-nums mt-1 font-display text-[1.75rem] font-semibold text-ink">
              {order?.orderNumber ?? orderNumber}
            </p>
          </div>
          {order && (
            <div className="text-right">
              <p className="text-[0.8125rem] font-bold text-ink-soft">Total</p>
              <Price
                paise={order.totalPaise}
                className="font-display text-[1.4rem] font-semibold text-ink"
              />
            </div>
          )}
        </div>

        {order?.paymentMethod === "upi_manual" && (
          <UpiPaymentPanel
            orderNumber={order.orderNumber}
            upiId={settings.upiId}
            upiUri={upiUri}
            genericUpiUri={genericUpiUri}
            upiAppLabel={appLabel}
            existingReference={order.upiReference}
            paymentStatus={order.paymentStatus}
          />
        )}

        {order?.paymentMethod === "cod" && (
          <div className="border border-cotton-200 bg-cotton-50 p-4 text-[0.9375rem] text-ink">
            <strong>Cash on Delivery selected.</strong> Payment status is{" "}
            <strong className="text-ink">unpaid / pending</strong> until
            collected on delivery. No online payment is required.
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <CopyOrderButton orderNumber={order?.orderNumber ?? orderNumber} />
          <LinkButton href="/track" variant="primary">
            Track order
          </LinkButton>
        </div>

        <StitchDivider />

        <p className="text-[0.875rem] text-ink-soft">
          Orders are confirmed once reviewed by the seller. Payment is never
          marked complete automatically.
        </p>
      </div>
    </div>
  );
}

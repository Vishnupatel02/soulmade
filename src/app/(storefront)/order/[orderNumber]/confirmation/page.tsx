import type { Metadata } from "next";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { buildUpiPaymentUri, type UpiAppId } from "@/lib/payments/upi";
import { isMobileUserAgent } from "@/lib/device";
import { formatPaise } from "@/lib/money";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import { LinkButton } from "@/components/ui/Button";
import { CopyOrderButton } from "@/components/storefront/CopyOrderButton";
import { UpiPaymentPanel } from "@/components/storefront/UpiPaymentPanel";
import { StitchDivider } from "@/components/ui/StitchDivider";
import {
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/modules/orders/state";

export const metadata: Metadata = { title: "Order status" };

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const [settings, hdrs] = await Promise.all([
    getPublicSiteSettings(),
    headers(),
  ]);
  const initialIsMobile =
    hdrs.get("sec-ch-ua-mobile") === "?1" ||
    isMobileUserAgent(hdrs.get("user-agent"));

  let order: {
    orderNumber: string;
    totalPaise: number;
    status: string;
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
          status: orders.status,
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

  const appId = (order?.upiApp ?? "gpay") as UpiAppId;
  const payeeName =
    settings.upiPayeeName?.trim() ||
    settings.storeName?.trim() ||
    "soulmade handcrafted gifts";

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

  // Generated 100% locally on our server (never sends payment info to third-party QR APIs)
  const qrDataUrl =
    order?.paymentMethod === "upi_manual" &&
    order.paymentStatus !== "paid" &&
    upiUri
      ? await QRCode.toDataURL(upiUri, {
          width: 260,
          margin: 2,
          errorCorrectionLevel: "M",
          color: { dark: "#1e2a26", light: "#f3efe4" },
        })
      : null;

  const isPaid = order?.paymentStatus === "paid";
  const isFulfilling =
    order?.status === "processing" ||
    order?.status === "packed" ||
    order?.status === "shipped" ||
    order?.status === "delivered";

  return (
    <div className="site-container py-16 md:py-24">
      <div className="max-w-[70ch] space-y-6 border border-cotton-200 bg-cotton-100 p-6 md:p-8">
        <div className="space-y-2">
          <h1 className="type-h1 text-ink">
            {isPaid
              ? "Order placed and payment verified"
              : order?.paymentMethod === "cod"
                ? "Order placed (Cash on Delivery)"
                : "Order placed — awaiting payment"}
          </h1>
          <p className="text-ink-soft">
            Save your order number below to track payment verification and
            fulfillment updates.
          </p>
        </div>

        {order && (
          <ol className="grid grid-cols-1 gap-3 text-[0.875rem] sm:grid-cols-3">
            <li className="space-y-1 border border-pistachio/40 bg-cotton-50 p-3">
              <p className="font-bold text-ink">1. Order placed</p>
              <StatusPill label="Saved" tone="success" />
            </li>
            <li className="space-y-1 border border-cotton-200 bg-cotton-50 p-3">
              <p className="font-bold text-ink">2. Payment</p>
              <StatusPill
                label={
                  isPaid
                    ? "Verified"
                    : order.paymentMethod === "cod"
                      ? "Unpaid (COD)"
                      : "Awaiting verification"
                }
                tone={isPaid ? "success" : "warn"}
              />
            </li>
            <li className="space-y-1 border border-cotton-200 bg-cotton-50 p-3">
              <p className="font-bold text-ink">3. Fulfillment</p>
              <StatusPill
                label={
                  ORDER_STATUS_LABELS[order.status as OrderStatus] ??
                  order.status
                }
                tone={isFulfilling ? "indigo" : "neutral"}
              />
            </li>
          </ol>
        )}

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
            amountFormatted={formatPaise(order.totalPaise)}
            upiId={settings.upiId}
            upiUri={upiUri}
            qrDataUrl={qrDataUrl}
            initialIsMobile={initialIsMobile}
            initialUpiApp={appId}
            existingReference={order.upiReference}
            paymentStatus={order.paymentStatus}
          />
        )}

        {order?.paymentMethod === "cod" && (
          <div className="border border-cotton-200 bg-cotton-50 p-4 text-[0.9375rem] text-ink">
            <strong>Cash on Delivery selected.</strong> Payment status remains{" "}
            <strong>unpaid</strong> until collected on delivery. No online
            payment is required.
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
          Payment is never marked complete automatically. The shop owner
          verifies received UPI payments and COD collection manually from the
          admin panel.
        </p>
      </div>
    </div>
  );
}
